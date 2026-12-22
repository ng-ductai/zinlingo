# Worker
Keep queue payloads versioned and avoid user details. Use the event ID for replay. Consumer receipts and projections commit together. Exercise duplicate delivery and shutdown. Do not reset sentAt or delete jobs on shared systems during tests.
