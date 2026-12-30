# Quản trị tài khoản · Sprint 5

- LINGO-413. Admin → Phân quyền chi nhánh → chọn chi nhánh → Tra cứu tài khoản. Tìm theo tên, lọc trạng thái và phân trang 25 tài khoản. Chỉ thành viên của chi nhánh được liệt kê.
- LINGO-414. Chỉ ADMIN được khóa/mở tài khoản học viên toàn hệ thống. Khóa hủy phiên và mã xác thực trong cùng giao dịch. Mở khóa yêu cầu đăng nhập mới. ConfigAudit ghi actorId, branchId, userId và thay đổi với action access.
- LINGO-415. ADMIN đặt tên vai trò tra cứu trong từng chi nhánh, chọn quyền xem trạng thái và gán cho thành viên. Một vai trò bổ sung trên mỗi thành viên. Không cấp quyền sửa. Đổi vai trò cơ sở sẽ gỡ quyền bổ sung. Gỡ mọi liên kết trước khi xóa vai trò.

POST /api/v1/access/directory nhận branchId, search, locked và offset. POST /api/v1/access/configure nhận branchId, version và action policy, grant hoặc lock. Khi gặp 409 hãy tải lại và kiểm tra thay đổi trước khi thử lại.

Áp dụng migration 20261230050000_account_access trước khi cập nhật API, sau đó cập nhật Admin. Khi cần rollback, giữ nguyên dữ liệu và giữ API có kiểm tra locked khi có tài khoản bị khóa. Chạy tests/integration/platform.mjs trên DB dùng riêng cho CI.

## LINGO-412 · Chờ nghiệm thu staging

Theo [quy trình danh tính](identity-v6.12.md), kiểm tra cấu hình HTTPS, LEARN_ORIGIN, RESEND_API_KEY, IDENTITY_FROM, GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET trên staging. Dùng tài khoản thử nghiệm để xác minh email, kiểm tra liên kết đã dùng, reset mật khẩu, phiên cũ và liên kết Google. Khóa tài khoản rồi thử đăng nhập Google và mật khẩu, mở khóa và thử lại. Chỉ ghi kết quả, thời điểm và mã bản dựng vào Jira. Không lưu token hoặc liên kết cá nhân.
