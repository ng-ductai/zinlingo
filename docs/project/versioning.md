# Đối chiếu phiên bản Zinlingo

| Thành phần | Cách xác định |
| --- | --- |
| Mã nguồn | Nhánh tính năng qua PR vào develop, sau đó PR vào main. Tag vMAJOR.MINOR.PATCH và GitHub Release trỏ tới commit đã kiểm tra trên main. |
| API | Đường dẫn /api/v1 xác định thế hệ giao diện. Số này độc lập với số phiên bản sản phẩm. |
| Bài học | Edition có key và version duy nhất theo cặp. LessonRun và Homework giữ editionId để đối chiếu phiên bản đã học hoặc được giao. |
| Cơ sở dữ liệu | Các migration có thứ tự trong packages/database/prisma/migrations. Đối chiếu bằng prisma migrate status với schema tương ứng trên môi trường cần kiểm tra. Giữ nguyên migration đã áp dụng. |
| Triển khai | Workflow Build release images chạy thủ công từ main, gắn SHA vào ảnh web, admin, api và worker. Đối chiếu SHA với tag và kiểm tra digest thực tế từng dịch vụ. |

## Ví dụ kiểm tra

Chạy trong checkout đã cập nhật tag.

~~~sh
git rev-parse 'v6.9.0^{commit}'
git describe --tags --always --dirty
pnpm exec prisma migrate status --schema packages/database/prisma/schema.prisma
~~~

Lệnh thứ nhất cho commit phát hành. Lệnh thứ hai mô tả mã đang mở. Lệnh cuối dùng kết nối database của môi trường hiện tại. Không đưa thông tin kết nối vào log chia sẻ.

Chart Helm tại thời điểm rà soát V6.10 vẫn ghi 6.1.0 ở version, appVersion và giá trị tag mặc định. Khi triển khai cần kiểm tra ảnh đã được xây dựng, dùng tag SHA đã xác minh và ghi lại digest. GitHub Release không tự cập nhật cụm. Chưa có màn hình hiển thị phiên bản đang chạy. Khi quay lui cần kiểm tra tương thích schema trước khi đổi ảnh.
