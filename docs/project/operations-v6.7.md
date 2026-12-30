# Zinlingo V6.7 · Quản trị tính năng và nhật ký

## Sử dụng

Mở Admin → Quản trị tính năng · Thông báo · Nhật ký. Chọn các mục rồi nhấn **Lưu cấu hình**. Kiểm tra số phiên bản và mở bản ghi mới nhất. Khi gặp 409, tải lại và đối chiếu trước khi sửa tiếp.

- LINGO-404. Media và chấm câu trong phần nghe chép chính tả áp dụng toàn hệ thống. Tắt chấm câu không tắt bài tập cơ bản hoặc xóa nội dung. Chọn các gói được lưu và ôn thẻ ngữ cảnh. Gói hiện hành do máy chủ tính theo thời gian và đăng ký chưa thu hồi. Tài khoản không có gói hiệu lực được tính là Free. Bỏ hết lựa chọn để tạm dừng thẻ. Cờ không cấp thêm hạn mức.
- LINGO-405. Thông báo tiếng Việt và Anh tối đa 250 ký tự mỗi bản, email hỗ trợ công khai. Để trống để ẩn. Không nhập thông tin nhạy cảm. Máy chủ kiểm tra ở mỗi yêu cầu mới, trang học làm mới định kỳ 30 giây hoặc khi quay lại cửa sổ. Tải lại để xem ngay.
- LINGO-406. Chỉ ADMIN đọc được nhật ký. Lọc theo cấu hình tính năng hoặc mặc định và khóa của Settings Center. Mỗi trang 20 thay đổi, mới nhất trước. Hiển thị mã admin, thời gian và giá trị trước/sau. Không có API sửa/xóa nhật ký. Không ghi thay đổi cá nhân, thao tác bị từ chối, phiên hoặc mật khẩu. Nhật ký cùng giao dịch với cập nhật. Đây chưa phải kho lưu trữ chống sửa trực tiếp bởi DBA.
- LINGO-407. Kiểm thử trên cơ sở dữ liệu dùng riêng. Studio và kiểm thử giao diện thay đổi cấu hình tạm thời. Không chạy trên production.

## API và triển khai

GET /api/v1/configuration công khai, GET /api/v1/features/me cần đăng nhập. ADMIN dùng GET/PUT /api/v1/admin/controls và GET /api/v1/admin/audit với action tùy chọn (controls, settings) và before là số ID. PUT yêu cầu đầy đủ trường và phiên bản đang xem. 400 cho đầu vào sai, 401 khi thiếu phiên, 403 khi thiếu quyền hoặc tính năng tắt, 409 khi phiên bản cũ.

Sao lưu rồi chạy prisma migrate deploy --schema packages/database/prisma/schema.prisma. Migration 20261230010000_controls mặc định bật các tính năng V6.6 và để trống thông báo. Cập nhật API, web và admin. Kiểm tra tài khoản thử, thay đổi và khôi phục một cờ. Quay lui bằng cách đặt lại giá trị theo nhật ký rồi khôi phục ứng dụng cũ, giữ hai bảng mới. Phiên bản cũ không kiểm tra các cờ. Nếu cần duy trì hạn chế, chặn đường dẫn ở gateway trước khi hạ phiên bản.

Kiểm tra bằng pnpm check, node scripts/boundaries.mjs, node --test tests/unit/*.test.mjs, tests/integration/studio.mjs, tests/integration/academy.mjs và tests/e2e/browser.mjs theo workflow test.yml.
