# Zinlingo v6.24.0

LINGO-445 · LINGO-463, LINGO-466, LINGO-469, LINGO-504. Sau migration terms, kiểm tra quyền tạo extension btree_gist và chạy migration schedule trước API. Quản lý cơ sở mở Đào tạo, chọn lớp theo kỳ, hợp đồng, phòng và giờ địa phương. Lịch tuần tối đa 52 buổi. Giờ không tồn tại bị từ chối, giờ lặp yêu cầu chọn lần đầu hoặc sau. Dời và hủy chỉ thay đổi một buổi. Thông báo trong bảng quản trị.

## System Architecture & Scalability

GET/POST /api/v1/campus/:org/:branch/schedule. Mỗi lần đọc kiểm tra quyền, phiên bản theo max(seq) của chi nhánh, cache tối đa 64 mục trong 15 giây mỗi API. Ghi khóa hàng chi nhánh, giới hạn 30 thay đổi thành công mỗi phút theo người và cơ sở. Token gắn nội dung và kết quả trong cùng giao dịch. Ràng buộc GiST chặn trùng phòng trong cơ sở, giáo viên trong tổ chức và lớp theo khoảng [đầu, cuối). Đo độ trễ khóa trước khi tăng lưu lượng. Khi lịch dài cần phân trang theo tuần.

## Phục hồi

Trước nâng cấp, lưu snapshot PostgreSQL nhất quán và pg_dump -Fc bằng tài khoản backup đọc đủ các tenant. Mã hóa bản sao, ghi thời điểm và số dòng theo cơ sở. Dùng pg_restore --exit-on-error vào DB trống cách ly có btree_gist, so sánh số buổi, số yêu cầu, phiên bản lớn nhất và kiểm tra quyền chéo bằng role ứng dụng. Thử gửi lại token, kiểm tra đúng một kết quả. Ghi RTO và RPO. Khi rollback dừng ghi lịch, quay API và admin về 6.23, giữ bảng mới, xóa cache bằng khởi động lại. Không phục hồi đè dữ liệu trực tiếp.
