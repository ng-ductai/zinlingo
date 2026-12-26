---
name: lingo-review
description: Review a Zinlingo diff for regressions across data ownership, HTTP roles, messaging, UI and deployment.
---
Start with git diff --stat and inspect the relevant files. Run node scripts/boundaries.mjs. Check both route aliases, stale permissions, retry keys, outbox receipts, migration order, Docker paths and Helm probes for touched areas. Report findings by impact with file, reproduction and suggested test. Explicitly name checks that were skipped.
