-- Template for an independently provisioned, campaign-only staging database.
-- Migration owner creates astraflame_campaign_runtime separately; never embed its password here.
-- Run data/migrations/campaign-public-v1.sql as migration owner first.
-- CONNECT to the selected database is a separate owner grant; no database name is assumed here.
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO astraflame_campaign_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  astraflame_campaign_visitors, astraflame_campaign_heads, astraflame_campaign_budgets
TO astraflame_campaign_runtime;
-- Runtime role must not own these objects or inherit migration/admin roles.
