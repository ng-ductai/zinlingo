# Chạy thử gói học V4

Chế độ mặc định là off. Chỉ chạy trên dữ liệu thử. Từ root tạo .env lần đầu bằng node scripts/setup.mjs. Nếu đã có .env thì giữ nguyên. Khởi động bằng BILLING_MODE=sandbox docker compose up -d --build. Khi dùng Helm, đặt BILLING_MODE=sandbox trong Secret của API tại namespace thử nghiệm và rollout lại API. Không dùng chế độ này cho dữ liệu thật.

Mở localhost:3000, đăng ký người học, vào Gói học, chọn kỳ và tạo đơn. Dùng cửa sổ riêng tư khác đăng nhập admin ở localhost:3001 với mật khẩu trong .env. Mở Gói học, làm mới và duyệt đúng ID trong 30 phút. Trang người học cập nhật sau tối đa 15 giây hoặc khi mở lại. Hoàn tiền thử thu hồi gói và số lượt bổ sung chưa dùng. Tắt tạo và duyệt đơn bằng BILLING_MODE=off docker compose up -d api. Tắt sandbox không thu hồi các kỳ đã cấp, hãy dùng DB riêng.

## Nâng cấp DB

Cài mới dùng prisma migrate deploy, sau đó chạy seed. Nếu DB V3 đã tạo bằng db push, sao lưu và so sánh schema với 20261221000000_v3 trên bản sao. Khi trùng khớp và chưa có lịch sử migration, chạy pnpm exec prisma migrate resolve --applied 20261221000000_v3 --schema packages/database/prisma/schema.prisma trên bản sao trước. Sau đó chạy pnpm initdb và kiểm tra dữ liệu cũ. Không đánh dấu baseline nếu khác schema. Không dùng migrate reset trên hệ thống có dữ liệu. Quay lại ứng dụng V3 chỉ sau khi dừng ghi, giữ nguyên bảng V4 và phục hồi bản sao nếu cần.

## Chuyển sang thu tiền thật

PaymentProvider hiện chỉ có SandboxProvider. Không gắn cổng thật vào endpoint quyết định admin. Phải có API tạo giao dịch riêng, xác minh webhook trên raw body theo tài liệu nhà cung cấp, quản lý khóa ngoài repo, xác thực mã merchant, số tiền, currency, trạng thái và mã sự kiện. Ghi nhận idempotency, đối soát và audit, tách hoàn tiền khỏi việc chỉ cập nhật DB. Tách dữ liệu sandbox. Bổ sung quy trình thuế, hóa đơn, gia hạn, hủy, retry và khiếu nại. Không có biến môi trường nào tự bật thu tiền thật trong V4.
