# Zinlingo v6.13.1 · Developer Experience

LINGO-419–421 · [Cách chạy và kiểm tra Portal](../../README.md). Proxy chỉ dùng local. Staging và phát hành là các bước riêng.

# Zinlingo v6.13 · Sprint 5

[Quản trị tài khoản](access-v6.13.md) · Đã merge vào main.

# Zinlingo v6.12 · Sprint 4

[Phạm vi và kiểm thử](identity-v6.12.md) · [Roadmap](roadmap-v7.md). Bản phát hành gần nhất trên main là v6.11.0.

## Ghi chú lịch sử

# Zinlingo V6.2

- Đọc docs/v6.1/README.md. Studio quản lý Content, phiên bản Edition và lịch sử thao tác. API Academy đọc Edition, chấm theo editionId. Media dùng cùng ID. Không chỉnh trực tiếp SQL migration đã áp dụng.
- Jira dùng 396 dòng trong docs/jira/backlog.csv. Đọc hướng dẫn nhập và chọn module trong docs/v6.1/agent-index.md.

- Xem docs/runbooks/academy.md. Module academy sở hữu hồ sơ, danh mục và lịch sử. Hồ sơ học tập khác dữ liệu luyện từ.

- apps/web và apps/admin chia theo tính năng. UI dùng hợp đồng chung trong packages/contracts và packages/api-client.
- apps/api/src/modules chứa identity, learning, content và billing. Giữ giao dịch cấp quyền và trừ lượt trong PostgreSQL. Chỉ tách service khi có nhu cầu triển khai độc lập và đã thiết kế cơ chế đồng bộ dữ liệu.
- apps/worker dùng Redis và BullMQ cho tác vụ xuất dữ liệu. Chưa cần Kafka hoặc RabbitMQ cho gói học.
- Agent hỗ trợ lập trình đọc AGENTS.md và hướng dẫn gần mã nguồn nhất. Xem .agents/skills và .agents/workflows. Không có tác nhân AI chạy nền hay gia sư AI.
- Free, Premium và Pro dùng giá mẫu. Trước khi mở bán cần tích hợp nhà cung cấp, xác minh webhook, đối soát giao dịch, xử lý hoàn tiền thật và kiểm thử khôi phục.
- Chạy pnpm check, pnpm boundaries, pnpm test, pnpm test:billing và pnpm build trước khi phát hành. Xem docs/runbooks/billing.md trước khi nâng DB cũ.

- V6.5 · Sprint 3 — [Context cards and FSRS](context-v6.5.md)

- V6.6 · [Settings Center, User Preferences và Multi-tenant](settings-v6.6.md)

- V6.7 · [Feature Flags, Admin Configuration và Audit Logs](operations-v6.7.md)

- [V6.8 · LINGO-408 · Phân quyền chi nhánh](access-v6.8.md)

- [V6.9 · LINGO-409 · Lớp học và kết quả](classrooms-v6.9.md)

- [V6.10 · LINGO-410 · Báo cáo học tập](analytics-v6.10.md)

- [V6.11 · LINGO-411 · Quản lý phiên bản, phát hành và rollback](versioning.md)
