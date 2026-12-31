-- Disposable PostgreSQL reference schema only. Never run as a production migration.
CREATE SCHEMA campus;
SET search_path = campus, pg_catalog;
CREATE TABLE currency(code text PRIMARY KEY CHECK(code ~ '^[A-Z]{3}$'), digits smallint NOT NULL CHECK(digits BETWEEN 0 AND 4));
CREATE TABLE entity(
 org text, id text, country text NOT NULL CHECK(country ~ '^[A-Z]{2}$'),
 registration text NOT NULL, functional text NOT NULL REFERENCES currency,
 PRIMARY KEY(org,id), UNIQUE(org,country,registration), UNIQUE(org,id,functional));
CREATE TABLE site(
 org text, entity text, branch text, zone text NOT NULL, locale text NOT NULL,
 PRIMARY KEY(org,entity,branch), UNIQUE(org,branch), FOREIGN KEY(org,entity) REFERENCES entity);
CREATE TABLE tax_rule(
 org text, entity text, id text, category text NOT NULL, valid daterange NOT NULL CHECK(NOT isempty(valid)),
 kind text NOT NULL, rate numeric(10,8),
 CHECK((kind='outside' AND rate IS NULL) OR (kind='zero' AND rate IS NOT NULL AND rate=0)
 OR (kind='taxable' AND rate IS NOT NULL AND rate>0)),
 PRIMARY KEY(org,entity,id), FOREIGN KEY(org,entity) REFERENCES entity);
CREATE TABLE document(
 org text, entity text, branch text NOT NULL, id text, source_key text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('charge','receipt','refund','invoice','expense','adjustment','replacement')),
 original text, student text, issued_at timestamptz NOT NULL, business_date date NOT NULL,
 currency text NOT NULL REFERENCES currency, functional text NOT NULL,
 amount_minor bigint NOT NULL CHECK(amount_minor>=0), base_minor bigint NOT NULL CHECK(base_minor>=0),
 fx numeric(38,18) NOT NULL CHECK(fx>0), fx_source text NOT NULL, fx_date date NOT NULL,
 CHECK(currency<>functional OR (fx=1 AND base_minor=amount_minor)),
 CHECK(kind NOT IN ('refund','adjustment','replacement') OR (original IS NOT NULL AND original<>id)),
 PRIMARY KEY(org,entity,id), UNIQUE(org,entity,source_key), UNIQUE(org,entity,id,currency),
 FOREIGN KEY(org,entity,branch) REFERENCES site, FOREIGN KEY(org,entity,functional) REFERENCES entity(org,id,functional),
 FOREIGN KEY(org,entity,original) REFERENCES document);
CREATE TABLE invoice_line(
 org text, entity text, doc text, seq int, rule text NOT NULL, snapshot jsonb NOT NULL,
 net_minor bigint NOT NULL, tax_minor bigint NOT NULL, PRIMARY KEY(org,entity,doc,seq),
 FOREIGN KEY(org,entity,doc) REFERENCES document, FOREIGN KEY(org,entity,rule) REFERENCES tax_rule);
CREATE TABLE allocation(
 org text, entity text, receipt text, charge text, currency text NOT NULL, minor bigint NOT NULL CHECK(minor>0),
 PRIMARY KEY(org,entity,receipt,charge), CHECK(receipt<>charge),
 FOREIGN KEY(org,entity,receipt,currency) REFERENCES document(org,entity,id,currency),
 FOREIGN KEY(org,entity,charge,currency) REFERENCES document(org,entity,id,currency));
CREATE TABLE journal_line(
 org text, entity text, doc text, seq int, account text NOT NULL, signed_base_minor bigint NOT NULL CHECK(signed_base_minor<>0),
 PRIMARY KEY(org,entity,doc,seq), FOREIGN KEY(org,entity,doc) REFERENCES document);
CREATE FUNCTION balance() RETURNS trigger LANGUAGE plpgsql SET search_path=campus,pg_catalog AS $$
BEGIN
 IF (SELECT sum(signed_base_minor) FROM journal_line WHERE org=NEW.org AND entity=NEW.entity AND doc=NEW.doc)<>0
 THEN RAISE EXCEPTION 'unbalanced journal' USING ERRCODE='23514'; END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER balanced AFTER INSERT ON journal_line DEFERRABLE INITIALLY DEFERRED
 FOR EACH ROW EXECUTE FUNCTION balance();
CREATE FUNCTION immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'reverse posted entries instead'; END $$;
CREATE TRIGGER append_only BEFORE UPDATE OR DELETE ON journal_line FOR EACH ROW EXECUTE FUNCTION immutable();
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['entity','site','tax_rule','document','invoice_line','allocation','journal_line'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',t);
 EXECUTE format('CREATE POLICY tenant ON %I USING (org=current_setting(''campus.org'',true)) WITH CHECK (org=current_setting(''campus.org'',true))',t);
 END LOOP;
END $$;
