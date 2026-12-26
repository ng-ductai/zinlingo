# Zinlingo 6.1 · Quyết định kiến trúc

[Kiến trúc CMS](architecture/system-design.md) · [API V6.1](architecture/api-design.md)

## Luồng dữ liệu

Trình duyệt gọi /api trên cùng origin. Nginx tách yêu cầu giao diện Next.js và NestJS. Admin có Nginx riêng phục vụ tài sản Vite. Cả hai dùng chung cookie lingo trên localhost. Đăng nhập quản trị sẽ thay thế phiên đang dùng trong cùng trình duyệt. Dùng hồ sơ trình duyệt riêng khi cần kiểm thử hai vai trò.

| Thành phần | Trách nhiệm |
| --- | --- |
| apps/web | Trang học, Zustand cho cài đặt và khách, TanStack Query cho dữ liệu từ API, next-intl |
| apps/admin | React + Vite, xem thống kê, thêm/sửa/ẩn từ, gửi yêu cầu xuất kho |
| apps/api | NestJS, Passport JWT, guard quyền, DTO bằng Zod, Swagger, metrics |
| apps/worker | Xử lý job export qua BullMQ, ghi JSON riêng tư lên MinIO |
| packages/database | Prisma schema, seed và dữ liệu mẫu |
| packages/ui, i18n, config, contracts, api-client, design-tokens, utils, validation | Thành phần và hợp đồng chia sẻ, nhập trực tiếp từ TypeScript |

Backend tách StorageModule, IdentityModule, LearningModule, AcademyModule, StudioModule, ContentAdminModule và BillingModule trong một ứng dụng NestJS với controller, service và Repository mở rộng PrismaClient, truyền phụ thuộc qua constructor. FsrsScheduler cô lập thư viện lịch ôn. HTTP và MinIO đóng vai trò adapter. Không có dịch vụ mạng riêng cho từng nghiệp vụ. Chỉ worker chạy tách tiến trình. Billing mô phỏng giao dịch và quản lý quyền học. Xem [runbook](runbooks/billing.md).

## Dữ liệu

User 1–n Session, Card, Attempt và Day. Word 1–n Card và Attempt. Card có khóa ghép userId và wordId. Trường memory chứa trạng thái thẻ FSRS tuần tự hoá. Attempt ghi từng hoạt động. Day đếm số từ khác nhau và tổng thời gian theo UTC+7. Khi ghi kết quả, khoá hàng User trong transaction PostgreSQL để tuần tự hoá các lượt của cùng một người. Dữ liệu điểm và thời gian do trình duyệt tự khai, chỉ phù hợp cho tự học.

Không chuyển đổi tệp SQLite hoặc mật khẩu của MVP. Trước khi thay hệ thống đang dùng, xuất dữ liệu nguồn và thử nhập trong DB riêng. Seed thêm từ chưa có theo cột en và tạo admin nếu chưa tồn tại. Đổi ADMIN_PASSWORD sau lần đầu không tự đổi mật khẩu trong DB. Không đổi khóa PostgreSQL trong .env khi volume đã tồn tại mà chưa xoay khóa DB.

## Hợp đồng API

Đường dẫn /api trong bảng cũng có phiên bản /api/v1. GET /api/v1/admin/activity trả thống kê đã tổng hợp. Mọi thao tác ghi gửi Content-Type application/json và Origin trùng ORIGINS. Ngoài đăng ký, đăng nhập và danh sách từ, API dữ liệu yêu cầu cookie. Swagger hiển thị đường dẫn, xem payload cụ thể bên dưới.

| Phương thức | Đường dẫn | Dữ liệu |
| --- | --- | --- |
| POST | /api/register, /api/login | username, password |
| POST | /api/logout | {} |
| GET | /api/me | hồ sơ, cards, days |
| GET | /api/words | từ đang mở |
| PUT | /api/saved/:id | saved boolean |
| POST | /api/results | wordId, mode, seconds 0–300, rating 0–3 cho review, correct cho quiz hoặc dictation |
| GET | /api/admin/overview | tổng tài khoản, lượt học và kho từ |
| POST, PUT | /api/admin/words, /api/admin/words/:id | en, vi, ipa, example, topic 0–3, active |
| POST, GET | /api/admin/export, /api/admin/export/:id | tạo job bằng {}, tra cứu trạng thái và key |
| GET | /health, /metrics | tình trạng DB và chỉ số Prometheus |

## Lộ trình vận hành

Docker Compose dành cho máy phát triển. Trước khi mở Internet cần kiểm thử migration trên bản sao, TLS và SECURE_COOKIE=true, giới hạn origin, giới hạn đăng nhập theo IP thực ở proxy, backup và thử restore PostgreSQL, tài khoản MinIO riêng chỉ có quyền cần thiết. Đặt chính sách lưu log và xóa phiên hết hạn. Bảo vệ các cổng quản trị. Không triển khai công khai trực tiếp cấu hình mẫu.
