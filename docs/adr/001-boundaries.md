# ADR 001 · Modular Monolith và sự kiện

Trạng thái đã áp dụng cho V3. Backend vẫn là một tiến trình NestJS, có worker chạy độc lập. Chỉ tách dịch vụ khi có nhu cầu triển khai, bảo mật hoặc tải riêng.

## Ranh giới

| Module | Sở hữu | Điểm tích hợp |
| --- | --- | --- |
| Identity | User và Session | Cookie, JWT, vai trò và thu hồi phiên |
| ContentAdmin | Word và quản lý export | REST, job export |
| Learning | Attempt, Day, Card, Outbox | RecordPort và PrismaRecordAdapter |
| Worker | ConsumedEvent và Activity | BullMQ, hợp đồng learning.completed.v1 |
| Storage | PrismaClient dùng chung, kết nối Redis | Hạ tầng của monolith |

Phần ghi kết quả đi qua cổng RecordPort. Các truy vấn hồ sơ, danh mục và lưu từ vẫn truy cập chung Prisma. Đường đọc này và khóa hàng User cần thay bằng mô hình đọc cục bộ hoặc API trước khi tách DB. Chưa có giao dịch phân tán.

## Cơ chế ghi và phát lại

1. POST /api/v1/results nhận Idempotency-Key tùy chọn dạng UUID. Client gửi lại một lần khi mất kết nối với cùng khóa. Mỗi lượt nhấn mới có khóa riêng. API giữ tương thích /api/results.
2. Khóa hàng người học trong transaction. Cùng người và khóa với payload giống trả hồ sơ hiện hành, khác trả 409. Chỉ lần đầu cập nhật thẻ, thống kê ngày, Attempt và Outbox. Không ghi thông tin cá nhân trong payload sự kiện.
3. Worker tìm tối đa 50 sự kiện chưa gửi, đẩy BullMQ với jobId bằng ID lượt học rồi đánh dấu sentAt. Có thể phát trùng khi khởi động lại hoặc chạy nhiều replica. Consumer thêm receipt và tăng Activity trong cùng transaction, chỉ tăng khi receipt mới. API admin trả kết quả tổng hợp bất đồng bộ.
4. Redis phải có persistence và chính sách noeviction. sentAt là thời điểm enqueue, không phải xác nhận xử lý. Khi hết retry, kiểm tra failed jobs và receipt, sau đó retry job có cùng ID. Nếu mất queue, chỉ reset sentAt cho sự kiện đã xác minh thiếu receipt. Không xóa receipt trước khi hết thời hạn phát lại. Định nghĩa retention trước khi vận hành lâu dài.

## Tách dịch vụ đầu tiên

Bắt đầu từ analytics. Tách consumer và Activity/ConsumedEvent, di chuyển truy vấn admin/activity qua REST nội bộ, giữ hợp đồng id, kind, day, mode. Chạy song song bằng queue riêng và đối chiếu tổng trước khi chuyển đọc. Khi cần đổi broker, thay adapter EventBus và consumer, giữ outbox và quy tắc dedup. Schema mới không tương thích phải có version mới. Không chia sẻ JWT secret cho cả hệ thống khi tách Identity.
