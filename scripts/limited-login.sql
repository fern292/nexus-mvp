-- A login for the running site that can read and write rows, and nothing else: it can't change or
-- delete tables, make other logins, or see how the database was migrated.
--
--   psql "$DATABASE_URL" -v login=folioheron_app -v password="$(openssl rand -hex 32)" \
--     -f scripts/limited-login.sql
--
-- Safe to run again, which also changes the password. Tables made later by the login that runs
-- this are included by themselves.
\set ON_ERROR_STOP on
\set QUIET on
BEGIN;

SELECT NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'login') AS is_new \gset
\if :is_new
CREATE ROLE :"login" LOGIN PASSWORD :'password' NOCREATEDB NOCREATEROLE;
\else
ALTER ROLE :"login" LOGIN PASSWORD :'password';
\endif

GRANT USAGE ON SCHEMA public TO :"login";
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO :"login";
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO :"login";
REVOKE ALL ON TABLE "_prisma_migrations" FROM :"login";

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO :"login";
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO :"login";

COMMIT;
