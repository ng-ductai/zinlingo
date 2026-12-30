# Zinlingo V6.6 · Settings Center

## Sử dụng

Đăng nhập web học, mở **Cài đặt** cạnh tên tài khoản. Học viên và quản trị viên đều có tùy chọn riêng. Thay đổi được lưu tự động. Chọn **Kế thừa** để bỏ ghi đè cho một mục hoặc **Khôi phục mặc định** cho tất cả mục có thể sửa. Tải lại trang hoặc quay lại cửa sổ để nhận cấu hình từ thiết bị khác. Khách vẫn dùng tùy chọn cục bộ, không tự nhập dữ liệu máy dùng chung vào tài khoản.

Trong ứng dụng Admin, mở **Settings Center · Cấu hình hệ thống**. Thay đổi áp dụng cho tài khoản chưa ghi đè. Chọn **Khóa** để ép giá trị kể cả với tài khoản đã tùy chỉnh. Khi bỏ khóa, lựa chọn riêng trước đó có hiệu lực trở lại. Khôi phục giá trị mặc định trong Admin giữ nguyên danh sách khóa.

13 mục gồm ngôn ngữ Việt/Anh, giao diện, chữ lớn, giảm chuyển động, IPA, màu từ loại, giọng Mỹ/Anh/Úc tùy thiết bị, tốc độ 0,5–2×, phát 1–10 lần, khoảng nghỉ 0–10 giây, chế độ gợi ý, chu kỳ đổi từ nổi bật và chiều thẻ đầu tiên. Tốc độ và số lần lặp dùng giọng đọc trình duyệt. Chế độ gợi ý, màu và chiều thẻ có thể đổi tạm trong bài nếu không khóa.

## Hợp đồng và phân quyền

- GET và PUT /api/v1/settings/me lấy chủ sở hữu từ JWT. PUT thay toàn bộ ghi đè được phép sửa, gửi values và version hiện tại. Giá trị rỗng bỏ ghi đè. Không truyền userId.
- GET và PUT /api/v1/admin/settings yêu cầu ADMIN. PUT nhận thêm locked dưới dạng danh sách khóa. Chỉ lưu khóa khai báo ở packages/settings/index.ts. Không lưu bí mật hoặc quyền mua hàng.
- GET /api/v1/settings/me?organization=<id> yêu cầu Membership của chính tài khoản, kể cả ADMIN. Cấu hình theo thứ tự mặc định mã nguồn → nền tảng → tổ chức → cá nhân. Khóa cấp trước ưu tiên. PUT cá nhân chỉ cập nhật tài khoản. Chưa có giao diện tạo tổ chức, chọn chi nhánh hay quản lý lớp.
- 400 khi dữ liệu sai, 401 khi hết phiên, 403 khi thiếu quyền, 409 khi version cũ. Tải lại trước khi ghi tiếp. Khóa cấu hình phục vụ tùy chỉnh ứng dụng, không thay thế phân quyền nghiệp vụ.
- Khi bổ sung chi nhánh hoặc lớp, đối chiếu quan hệ với tổ chức và thành viên ở máy chủ, chèn lớp chính sách giữa tổ chức và cá nhân. Luôn tách cache theo tổ chức và tài khoản trước khi bật chuyển tổ chức. Cần cách ly riêng dữ liệu khóa học và thanh toán trước khi cung cấp SaaS.

## Vận hành và kiểm tra

Sao lưu PostgreSQL. Chạy prisma migrate deploy --schema packages/database/prisma/schema.prisma để áp dụng 20261230000000_settings trên V6.5. Cập nhật API trước Web và Admin. Khi quay lui, khôi phục ứng dụng cũ và giữ các bảng mới. Không chạy seed trên production.

Dùng DB thử riêng cho tests/integration/studio.mjs vì bài kiểm thử tạm thay đổi cấu hình nền tảng. Chạy pnpm check, node scripts/boundaries.mjs, node --test tests/unit/*.test.mjs, kiểm thử Academy và Studio, sau đó tests/e2e/academy.mjs trên Chromium. Kiểm tra cả việc đăng xuất khi đổi tài khoản.

## Jira

- LINGO-400 · Cài đặt cá nhân, đồng bộ và khôi phục.
- LINGO-401 · Cấu hình mặc định và khóa của admin.
- LINGO-402 · Kế thừa theo tổ chức, kiểm tra quyền và thu hồi.
- LINGO-403 · Kiểm thử, migration, tài liệu và rollback.

Bốn ticket đã tạo trực tiếp. Không nhập lại từ CSV. Feature flags, nhật ký quản trị, quản lý chi nhánh, thông báo và xác thực hai bước là phạm vi tiếp theo.
