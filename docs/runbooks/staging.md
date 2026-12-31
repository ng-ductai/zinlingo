# v6.16.0 · Developer Portal và staging

## Tiến độ

Mở http://dev.zinlingo.localhost và chọn JSON ở mục **Tiến độ dự án**. Chọn phạm vi và mở danh sách module. Chỉ đọc tệp trong bộ nhớ trình duyệt, tải lại trang để xóa. Không đồng bộ tự động. Tuyệt đối không gửi CSV chứa mô tả nội bộ vào Git.

Từ thư mục dự án, chuyển bản xuất audit chuẩn thành JSON bằng Python 3.11+. Truyền đúng ngày chụp. Các cột cần thiết là Jira, Loại, Phạm vi, Nhãn module, Trạng thái. Dùng Story hoặc Task, phạm vi MVP, Production, Future hoặc Mẫu. Module là slug chữ thường. Không tính Epic, Subtask và Mẫu.

```sh
mkdir -p .ai-local
python3 scripts/progress.py .ai-local/audit/Zinlingo-433.csv 2026-12-31 > .ai-local/progress.json
```

Windows PowerShell 5.1 dùng cmd.exe để chuyển hướng stdout của Python thành JSON ASCII, tránh UTF-16. Ví dụ dữ liệu giả để thử ngay trên mọi hệ điều hành nằm ở [progress.example.json](progress.example.json).

## LINGO-412 · Điều kiện trước khi nghiệm thu

1. Dùng môi trường staging riêng với cơ sở dữ liệu thử, DNS và TLS. Triển khai phiên bản web/API trùng nhau. Giới hạn cổng nội bộ, chỉ đưa reverse proxy HTTPS ra ngoài. Không đưa compose.dev.yaml lên staging.
2. Cấp riêng cho API các biến trong .env.example. Dùng LEARN_ORIGIN và STAGING_ORIGIN là cùng HTTPS origin, không có dấu / cuối. Đưa origin này vào ORIGINS, đặt SECURE_COOKIE=true và BILLING_MODE=off. Đặt GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, IDENTITY_FROM, RESEND_API_KEY trong kho bí mật. Khai báo callback Google bằng LEARN_ORIGIN nối với / và xác minh miền gửi.
3. Trên máy triển khai chạy `node --env-file=.env.staging scripts/staging.mjs --config` rồi `node --env-file=.env.staging scripts/staging.mjs`. Kiểm tra cấu hình chỉ xét sự hiện diện của khóa. Kiểm tra HTTP dùng GET, không gửi email. Sau merge, đặt biến repo STAGING_ORIGIN và chạy workflow Staging preflight từ main để kiểm tra từ bên ngoài.
4. Nghiệm thu bằng tài khoản thử đã được phép. Xác nhận thư thật đến, liên kết dùng một lần, từ chối mã hết hạn, đổi mật khẩu làm mất hiệu lực phiên cũ. Liên kết Google cùng email đã xác minh, từ chối email khác. Đăng nhập lại và đối chiếu lịch sử học. Gắn SHA, kết quả đã che thông tin và link CI vào Jira. Chỉ đóng LINGO-412 khi có đủ bằng chứng thật.
5. Nếu lỗi, dừng thử nghiệm, tắt nhà cung cấp lỗi và khôi phục cấu hình trước. Không xóa dữ liệu người học.
