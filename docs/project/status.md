# Zinlingo v6.25.0

LINGO-462, 465, 468, 471, 505 · Sau migration schedule, chạy attendance trước API/worker. Quản lý cơ sở mở Đào tạo → Thời khóa biểu → Điểm danh. Giáo viên có quyền đánh dấu lần đầu ở buổi được phân công qua API; quản lý sửa với lý do và revision, duyệt nghỉ từ trạng thái vắng, cấp một suất học bù còn hạn và dùng một lần trong cùng khóa. Học bù tạo đặt chỗ, điểm danh tại buổi đích riêng. Chốt kỳ khóa sửa và dời/hủy các buổi có điểm danh hoặc đã chốt. Chuyên cần và thông báo trong Academy của học viên.

GET /api/v1/campus/:org/:branch/attendance/:session; POST /api/v1/campus/:org/:branch/attendance với action mark, excuse, redeem, close và token UUID. GET /api/v1/attendance/me trả lịch sử và thông báo của chính tài khoản. Audit lưu trạng thái trước/sau, không cho sửa EXCUSED sau khi cấp suất (cần quy trình thu hồi riêng phiên bản sau).

## System Architecture & Scalability

Khóa chi nhánh và khóa duy nhất session/student, transaction atomic với Outbox campus.attendance.changed.v1. BullMQ dùng queue learning-events hiện hành; ConsumedEvent chống consumer ghi lặp, CampusNotice lưu theo scope. Retry và log delivery/fallback. Cache Redis 30s theo org, branch, session và max(seq), timeout 200ms, DB fallback. Log thời lượng ghi không chứa thông tin học viên. CI kiểm thử 8 lần gửi lại đồng thời, 12 GET đồng thời, phát hiện duplicate, quyền và consumer. Đây là smoke test concurrency, chưa đo tải production hoặc thiết lập SLA. Xem log worker relay.retry / delivery.failed và kiểm tra backlog Outbox.sentAt null. Rollback API, worker và admin cùng phiên bản, giữ bảng mới, không xóa outbox; xử lý tồn đọng trước khi bật lại. Không áp dụng email/push.
