---
name: lingo-billing
description: Change Zinlingo plans, quotas, credit balances, sandbox orders or provider adapters. Use when reviewing price, payment or entitlement behavior.
---
Read specs/004-billing and the custom functions in the latest SQL migration. Trace user ID from the guard to the transaction. Check price selection on the server, duplicate order keys, currency mismatch, stale approval, active period, credit exhaustion and refund replay. Keep the default provider off. Extend tests/integration/billing.mjs and run pnpm test:billing. If the provider changes, document its trust boundary and open requirements. Do not treat the sandbox as a live provider.
