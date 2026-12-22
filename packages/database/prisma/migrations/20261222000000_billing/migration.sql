CREATE TYPE "OrderState" AS ENUM ('PENDING','PAID','FAILED','REFUNDED');
CREATE TABLE "Plan" (
 code TEXT PRIMARY KEY, title TEXT NOT NULL, monthly INTEGER NOT NULL CHECK(monthly>=0),
 yearly INTEGER NOT NULL CHECK(yearly>=0), "reviewLimit" INTEGER CHECK("reviewLimit">=0),
 "speakLimit" INTEGER CHECK("speakLimit">=0), credits INTEGER NOT NULL DEFAULT 0 CHECK(credits>=0),
 active BOOLEAN NOT NULL DEFAULT true
);
INSERT INTO "Plan"(code,title,monthly,yearly,"reviewLimit","speakLimit",credits) VALUES
 ('free','Free',0,0,20,3,0), ('premium','Premium',99000,899000,NULL,30,30), ('pro','Pro',199000,1799000,NULL,100,100);
CREATE TABLE "Purchase" (
 id TEXT PRIMARY KEY,"userId" TEXT NOT NULL REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 "planCode" TEXT NOT NULL REFERENCES "Plan"(code) ON UPDATE CASCADE ON DELETE RESTRICT,
 months INTEGER NOT NULL CHECK(months IN(1,12)), amount INTEGER NOT NULL CHECK(amount>0),
 currency TEXT NOT NULL DEFAULT 'VND', provider TEXT NOT NULL, "requestId" TEXT NOT NULL,
 state "OrderState" NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Purchase_userId_requestId_key" ON "Purchase"("userId","requestId");
CREATE INDEX "Purchase_userId_createdAt_idx" ON "Purchase"("userId","createdAt");
CREATE TABLE "Subscription" (
 "purchaseId" TEXT PRIMARY KEY REFERENCES "Purchase"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 "userId" TEXT NOT NULL REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 "planCode" TEXT NOT NULL REFERENCES "Plan"(code) ON UPDATE CASCADE ON DELETE RESTRICT,
 "startsAt" TIMESTAMP(3) NOT NULL, "endsAt" TIMESTAMP(3) NOT NULL, "revokedAt" TIMESTAMP(3),
 CHECK ("endsAt">"startsAt")
);
CREATE INDEX "Subscription_userId_endsAt_idx" ON "Subscription"("userId","endsAt");
CREATE TABLE "PaymentEvent" (
 id TEXT PRIMARY KEY,"purchaseId" TEXT NOT NULL REFERENCES "Purchase"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 state "OrderState" NOT NULL,amount INTEGER NOT NULL,currency TEXT NOT NULL,actor TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "PaymentEvent_purchaseId_state_key" ON "PaymentEvent"("purchaseId",state);
CREATE TABLE "UsageCounter" (
 "userId" TEXT NOT NULL REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE CASCADE,
 day TEXT NOT NULL,feature TEXT NOT NULL,used INTEGER NOT NULL DEFAULT 0 CHECK(used>=0),
 PRIMARY KEY ("userId",day,feature)
);
CREATE TABLE "CreditEntry" (
 id TEXT PRIMARY KEY,"purchaseId" TEXT NOT NULL REFERENCES "Subscription"("purchaseId") ON UPDATE CASCADE ON DELETE RESTRICT,
 delta INTEGER NOT NULL,reason TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "CreditEntry_purchaseId_idx" ON "CreditEntry"("purchaseId");

-- Lock the account before reading usage and the current subscription.
CREATE FUNCTION lingo_consume(uid text, local_day text, feature_key text) RETURNS boolean
LANGUAGE plpgsql AS $$
DECLARE
  current_plan text;
  subscription_id text;
  cap int;
  used_count int;
  balance bigint;
BEGIN
  IF feature_key NOT IN ('review','speak') THEN RETURN TRUE; END IF;
  PERFORM 1 FROM "User" WHERE id=uid FOR UPDATE;
  SELECT "purchaseId","planCode" INTO subscription_id,current_plan FROM "Subscription"
    WHERE "userId"=uid AND "revokedAt" IS NULL AND "startsAt"<=now() AND "endsAt">now()
    ORDER BY "endsAt" DESC LIMIT 1;
  SELECT CASE WHEN feature_key='review' THEN "reviewLimit" ELSE "speakLimit" END
    INTO STRICT cap FROM "Plan" WHERE code=COALESCE(current_plan,'free');
  SELECT used INTO used_count FROM "UsageCounter" WHERE "userId"=uid AND day=local_day AND feature=feature_key;
  IF cap IS NOT NULL AND COALESCE(used_count,0)>=cap THEN
    IF subscription_id IS NULL OR feature_key<>'speak' THEN RETURN FALSE; END IF;
    SELECT COALESCE(sum(delta),0) INTO balance FROM "CreditEntry" WHERE "purchaseId"=subscription_id;
    IF balance<=0 THEN RETURN FALSE; END IF;
    INSERT INTO "CreditEntry"(id,"purchaseId",delta,reason) VALUES(gen_random_uuid()::text,subscription_id,-1,'EXTRA_SPEAK');
  END IF;
  INSERT INTO "UsageCounter" ("userId",day,feature,used) VALUES(uid,local_day,feature_key,1)
    ON CONFLICT ("userId",day,feature) DO UPDATE SET used="UsageCounter".used+1;
  RETURN TRUE;
END $$;

-- Only sandbox orders are accepted. The API checks the administrator's role.
CREATE FUNCTION lingo_settle(oid text, next_state "OrderState", actor_id text, expected_amount int, expected_currency text)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  u text;
  o "Purchase"%ROWTYPE;
  credits_count int;
  begins timestamp(3) := now() AT TIME ZONE 'UTC';
BEGIN
  IF NOT EXISTS(SELECT 1 FROM "User" WHERE id=actor_id AND role='ADMIN') THEN RETURN 'DENIED'; END IF;
  SELECT "userId" INTO u FROM "Purchase" WHERE id=oid;
  IF u IS NULL THEN RETURN 'MISSING'; END IF;
  PERFORM 1 FROM "User" WHERE id=u FOR UPDATE;
  SELECT * INTO STRICT o FROM "Purchase" WHERE id=oid FOR UPDATE;
  IF o.provider<>'sandbox' OR o.amount IS DISTINCT FROM expected_amount OR o.currency IS DISTINCT FROM expected_currency THEN RETURN 'MISMATCH'; END IF;
  IF o.state=next_state AND next_state<>'PENDING' THEN RETURN 'DUPLICATE'; END IF;
  IF o.state='PENDING' AND next_state='PAID' THEN
    IF o."createdAt"+interval '30 minutes'<=begins THEN RETURN 'EXPIRED'; END IF;
    IF EXISTS(SELECT 1 FROM "Subscription" WHERE "userId"=u AND "revokedAt" IS NULL AND "endsAt">begins) THEN RETURN 'ACTIVE'; END IF;
    SELECT credits INTO STRICT credits_count FROM "Plan" WHERE code=o."planCode";
    INSERT INTO "Subscription" ("purchaseId","userId","planCode","startsAt","endsAt")
      VALUES(oid,u,o."planCode",begins,begins+make_interval(months=>o.months));
    INSERT INTO "CreditEntry"(id,"purchaseId",delta,reason) VALUES(gen_random_uuid()::text,oid,credits_count*o.months,'GRANT');
  ELSIF o.state='PAID' AND next_state='REFUNDED' THEN
    UPDATE "Subscription" SET "revokedAt"=begins WHERE "purchaseId"=oid;
    INSERT INTO "CreditEntry"(id,"purchaseId",delta,reason)
      SELECT gen_random_uuid()::text,oid,-COALESCE(sum(delta),0)::int,'REVOKE' FROM "CreditEntry" WHERE "purchaseId"=oid;
  ELSIF o.state<>'PENDING' OR next_state<>'FAILED' THEN
    RETURN 'CONFLICT';
  END IF;
  UPDATE "Purchase" SET state=next_state WHERE id=oid;
  INSERT INTO "PaymentEvent"(id,"purchaseId",state,amount,currency,actor)
    VALUES(oid||'-'||next_state::text,oid,next_state,o.amount,o.currency,actor_id);
  RETURN 'APPLIED';
END $$;
