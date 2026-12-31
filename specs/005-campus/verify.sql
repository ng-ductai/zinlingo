\set ON_ERROR_STOP on
BEGIN;
\ir model.sql
CREATE ROLE campus_probe NOLOGIN;
GRANT USAGE ON SCHEMA campus TO campus_probe;
GRANT SELECT,INSERT ON ALL TABLES IN SCHEMA campus TO campus_probe;
SET LOCAL ROLE campus_probe;
INSERT INTO currency VALUES ('VND',0),('USD',2),('KWD',3);
SET LOCAL campus.org='A';
INSERT INTO entity VALUES ('A','VN','VN','1','VND'),('A','US','US','1','USD');
INSERT INTO site VALUES ('A','VN','HCM','Asia/Ho_Chi_Minh','vi-VN'),('A','US','NY','America/New_York','en-US');
INSERT INTO document VALUES ('A','VN','HCM','p','evt','receipt',NULL,'s',now(),current_date,'USD','VND',100,25000,25000,'fixture',current_date);
INSERT INTO journal_line VALUES ('A','VN','p',1,'cash',25000),('A','VN','p',2,'receivable',-25000);
SET CONSTRAINTS ALL IMMEDIATE;
DO $$ BEGIN
 BEGIN INSERT INTO journal_line VALUES ('A','VN','p',3,'cash',1); RAISE EXCEPTION 'unbalanced accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN INSERT INTO journal_line VALUES ('A','US','p',1,'cash',1); RAISE EXCEPTION 'foreign entity accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 BEGIN INSERT INTO document SELECT * FROM document; RAISE EXCEPTION 'duplicate accepted';
 EXCEPTION WHEN unique_violation THEN NULL; END;
END $$;
SET LOCAL campus.org='B';
DO $$ BEGIN
 IF EXISTS(SELECT FROM document) THEN RAISE EXCEPTION 'tenant leak'; END IF;
 BEGIN INSERT INTO entity VALUES ('A','x','VN','2','VND'); RAISE EXCEPTION 'cross write';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
ROLLBACK;
