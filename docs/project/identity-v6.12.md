# Zinlingo 6.12 · Tài khoản học viên

Sprint 4 từ 30/12/2026 đến 13/01/2027. [Mốc Jira](https://ngductai.atlassian.net/projects/LINGO/versions/10002/tab/release-report-all-issues) đang chờ nghiệm thu. Xem [đối chiếu và roadmap](roadmap-v7.md).

## Luồng sử dụng

1. Tạo tài khoản với tên đăng nhập như trước. Mở hồ sơ, nhập email và mật khẩu hiện tại. Mở thư và nhấn xác nhận. Từ đây có thể đăng nhập bằng tên hoặc email đã xác thực. LINGO-68.
2. Trong Đăng nhập chọn Quên mật khẩu, nhập email, mở liên kết và đặt mật khẩu mới. Đăng nhập lại trên mọi thiết bị. LINGO-69.
3. Trong hồ sơ đã xác nhận, chọn liên kết Google và dùng tài khoản có cùng email. Sau đó dùng nút Google trên màn hình đăng nhập. Không tự tạo hoặc ghép hai học viên. LINGO-70.
4. Hồ sơ cho biết số phiên chưa hết hạn và cho phép đăng xuất các phiên khác. Không lưu dấu vân tay thiết bị.

## Vận hành

- Sao lưu PostgreSQL. Áp dụng migration 20261230040000_identity bằng Prisma migrate deploy trước khi chạy API mới. Giữ cột mới nếu quay lại bản API cũ. Tài khoản cũ tiếp tục dùng username.
- Chỉ cấp biến bí mật cho API. LEARN_ORIGIN là origin của web không có dấu / cuối, thuộc ORIGINS. Khi triển khai dùng HTTPS và SECURE_COOKIE=true. Khai báo chính xác LEARN_ORIGIN cộng dấu / làm redirect URI của Google OAuth Web. Cấp GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET. Dùng RESEND_API_KEY và IDENTITY_FROM thuộc miền gửi đã xác minh. Xem .env.example. Không ghi mã, cookie hoặc liên kết vào log.
- Thiếu cấu hình thì ẩn nút tương ứng. Email gửi qua Resend, Google nhận yêu cầu openid email. Chỉ bật cho người dùng sau khi kiểm thử hộp thư và OAuth staging. Không dùng thông tin cá nhân thật trong fixture.
- Trong API /api/v1/identity, GET providers trả khả năng tích hợp. GET status, POST verify, google/link và revoke-others cần phiên đăng nhập. POST recovery trả phản hồi chung. POST confirm nhận purpose verify hoặc reset cùng token và mật khẩu mới khi reset. Google dùng POST google/start và google/login hoặc google/link.
- User.verifiedEmail và googleSubject là hai trường nullable, unique. IdentityChallenge giữ digest SHA-256, email, hạn 15 phút và mục đích, tối đa một dòng mỗi người mỗi mục đích. Liên kết mới thay thế liên kết cũ. Giao dịch kiểm tra và xóa mã đồng thời với cập nhật User. Reset xóa Session. Google dùng authorization code + PKCE, so khớp subject và email đã xác nhận. Lịch sử vẫn gắn với User.id.
- Kiểm thử bằng pnpm check, pnpm build, sau đó đặt IDENTITY_TEST_DATABASE_URL trỏ DB thử đã migrate và chạy node tests/integration/identity.cjs. Test thay thế HTTP nhà cung cấp trong tiến trình. CI chạy tests/integration/platform.mjs với API thực.
- Trước khi mở bán cần bổ sung xử lý gửi lại khi nhà cung cấp lỗi, dọn bản ghi hết hạn định kỳ và thử khôi phục backup. Đổi email đã xác nhận và gỡ Google cần quy trình xác thực lại riêng.
