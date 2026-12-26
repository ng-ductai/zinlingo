---
name: lingo-migration
description: Add a PostgreSQL migration and verify schema and compatibility for a Zinlingo release.
---
Read packages/database/AGENTS.md and docs/runbooks/billing.md. Add a new timestamped folder with migration.sql. Apply all migrations in order on an isolated database. Exercise relations, unique keys and custom functions. For upgrades, test an existing user and prior learning records. Include an operator rollback strategy. Avoid reset or db push on shared databases.
