# Đối chiếu v6.11.0 và kế hoạch đến v7.0

Mốc đối chiếu 53343e6. Phạm vi gồm cấu trúc bốn ứng dụng, các module API, schema, luồng tài khoản, dữ liệu mẫu và backlog trong Git. Đây là rà soát kỹ thuật theo chức năng, chưa kiểm toán bảo mật hay nghiệm thu mọi màn hình.

## Backlog

docs/jira/backlog.csv có 396 dòng dữ liệu gồm 44 Epic, 156 Story, 20 Task và 176 Subtask. Hai dòng trùng tiêu đề Khám phá nội dung là Epic 61244 và Story 61375, khác cấp và mục tiêu nên giữ cả hai. Không nhập lại CSV lịch sử. Các ticket bổ sung sau lần nhập cần kiểm tra riêng trên Jira. Chỉ ba story Sprint 4 đã được đối chiếu trực tiếp với Jira cho mốc này.

| ID gốc | Jira | Nghiệm thu |
|---|---|---|
| B61047 | LINGO-68 | Chưa xác nhận thì chưa đăng nhập bằng email. Từ chối mã cũ, hết hạn và dùng lại. |
| B61049 | LINGO-69 | Cùng phản hồi cho email lạ. Sau reset, các phiên và mật khẩu cũ không còn dùng được. |
| B61051 | LINGO-70 | Không gắn nếu email khác. Giữ nguyên người học và lịch sử khi đăng nhập lại. |

## Ưu tiên theo khoảng trống

| Mốc | Nền tảng đã có | Việc tiếp theo và điều kiện nghiệm thu |
|---|---|---|
| 6.12 | identity, Session, BranchRole | Ba story trên và thu hồi phiên. Sau đó thêm 2FA, khóa/mở tài khoản và quản lý từng thiết bị. |
| 6.13 | Admin, lớp, tổ chức và phân quyền theo chi nhánh | Bổ sung tra cứu người dùng, vai trò tùy chỉnh và nhật ký. Test cách ly chi nhánh tại API. |
| 6.14 | Studio, Courses, Edition | Duyệt nội dung và kiểm tra media trước xuất bản. Học lại vẫn đúng phiên bản đã chấm. |
| 6.15 | Báo cáo lớp, Excel, tiến độ bài | Bổ sung lịch sử cá nhân theo kỹ năng. Đối chiếu lượt học lại và thời gian. |
| 6.16 | Card, lịch ôn FSRS, dữ liệu từ mẫu dự phòng trong useStudySession | Kiểm tra đồng bộ và hàng đợi ôn. Phân biệt dữ liệu mẫu với tiến độ lưu trên máy chủ. |
| 6.17 | Ngày học và chuỗi học | Điểm chống cộng trùng, xếp hạng tự nguyện, kiểm thử múi giờ. |
| 6.18 | Bài nói và nghe chép | Thử chấm phát âm có đồng ý thu âm, hạn lưu và giới hạn chi phí. |
| 6.19 | Billing sandbox, quota, gói học | Kiểm thử đối soát, webhook lặp, hoàn tiền trước khi bật giao dịch thật. |
| 6.20 | Worker BullMQ, xuất dữ liệu | Lịch nhắc, hủy nhận, thử lại không gửi trùng và theo dõi lỗi. |
| 7.0 | Helm, CI, phiên bản | Diễn tập khôi phục, kiểm thử tải, SEO, quyền riêng tư và phê duyệt triển khai. |

Không đánh dấu Done cho tích hợp ngoài chỉ dựa vào mock. Trước mỗi sprint, so khớp theo ID gốc, quan hệ cha con và tiêu chí nghiệm thu, tránh tạo ticket theo tiêu đề đơn thuần.
