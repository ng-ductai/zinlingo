## Jira và phạm vi
- Mã LINGO-… trong tiêu đề và commit, liên kết ticket và tiêu chí nghiệm thu
- Nhánh đích develop cho task, main cho bản phát hành
- Thay đổi, phụ thuộc, phần loại trừ

## Bàn giao giữa các agent
- Điều phối viên ghi SHA gốc và phân công một người ghi cho mỗi tệp
- Mỗi vai trò dùng một worktree. Xem docs/agents.md và .agents/templates/handoff.md
- Vai trò / đường dẫn phụ trách / commit / kết quả kiểm tra
- Reviewer độc lập ghi các rủi ro còn lại và phương án hoàn tác

## Xác minh
- [ ] Đối chiếu diff với SHA gốc và kiểm tra dữ liệu nhạy cảm
- [ ] Chạy node scripts/boundaries.mjs và node --test tests/unit/*.test.mjs
- [ ] Đính kèm bằng chứng kiểm thử theo phạm vi, kể cả tình huống lỗi
- [ ] Kiểm tra Agent checks và Zinlingo CI trước khi hợp nhất
