# Zinlingo V6.5 · Sprint 3

- LINGO-112. In Giáo trình → Nghe chép chính tả, submit a sentence and open Tra từ on a supported word. Glosses cover starter content and selected contextual rules, not arbitrary English. Ambiguous bank without a supported clue stays unknown.
- LINGO-115. Sign in and use Thêm thẻ. POST /api/v1/notebook/words accepts edition, segment (zero-based) and word. The server resolves the active edition and captures the source sentence and meaning. Repeated saves preserve the snapshot and all scheduling data. Different segments have independent cards.
- LINGO-116. Ôn tập → Thẻ từ bài nghe shows due cards separately from legacy word drills. GET /api/v1/cards/due returns up to 30 cards, including backs for local flipping. Only the prompt renders until flip. Switching direction hides the back. Both directions share one schedule.
- LINGO-117. POST /api/v1/cards/review takes cardId, revision and rating (0 Again through 3 Easy). The server locks the learner, checks ownership, charges review quota and writes FSRS memory and receipt atomically. Replay of the same revision and rating returns the original due date. Conflicting scores and premature grading return 409. No client clock is accepted.

Apply 20261229020000_context before deploying API then web. To roll back, revert web and API together and retain both additive tables to preserve history. No backfill. Review events are separate from legacy attempt statistics.

Run node --test tests/unit/*.test.mjs, tests/integration/academy.mjs against a disposable API and tests/e2e/academy.mjs against the test web on port 3000. Check both widths, user isolation, concurrent retries and re-saving a scheduled card.
