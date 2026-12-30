# LINGO-409 · Lớp học và kết quả

## Luồng sử dụng

1. Trong Phân quyền chi nhánh, admin hoặc quản lý cấp vai trò cho tài khoản đã đăng ký. Mở đúng chi nhánh, đặt tên lớp, chọn Tạo lớp, Phân công giáo viên và Thêm học viên. Mỗi lớp có một giáo viên phụ trách tại một thời điểm. Tên lớp là duy nhất trong chi nhánh.
2. Giáo viên phụ trách, quản lý hoặc admin chọn một bài đang xuất bản rồi bấm Giao bài. Mỗi phiên bản chỉ được giao một lần trong lớp. Học viên mới thấy cả bài đã giao trước khi vào lớp.
3. Học viên mở lộ trình, xem Bài tập của lớp, làm đủ ba câu rồi quay lại để nộp điểm cao nhất. Có thể dùng kết quả có từ trước trên cùng phiên bản. Nếu học lại tốt hơn, nộp lại để cập nhật. Việc học riêng không tự động chia sẻ điểm.
4. Trong lớp, bấm Cập nhật kết quả rồi mở từng bài để xem ai đã nộp và điểm trên 3. Giáo viên không thấy câu trả lời hay lịch sử tự học. Học viên chỉ được xem kết quả của mình.

## Vòng đời và quyền

Rời lớp tạm ngưng tư cách thành viên và ẩn điểm khỏi danh sách hiện tại. Xếp lại vào cùng lớp sẽ khôi phục kết quả. Đổi vai trò học viên tại chi nhánh cũng tạm ngưng các lớp ở đó. Gỡ vai trò giáo viên sẽ bỏ phân công. Khôi phục vai trò cần xếp lớp hoặc phân công lại.

Bài tập gắn với Edition. Khi bài cũ đã lưu trữ, học viên vẫn có thể nộp kết quả đã hoàn thành của phiên bản đó. Muốn học bản mới cần giao lại. Chưa có hạn nộp, điểm tự luận hoặc phân trang danh sách.

## API và triển khai

GET /api/v1/classrooms trả lớp theo phiên. POST cùng đường dẫn nhận action và các trường sau.

| Action | Trường | Người thực hiện |
| --- | --- | --- |
| create | branchId, name | Admin, quản lý |
| teacher | classroomId, username | Admin, quản lý |
| seat | classroomId, username, active | Admin, quản lý |
| assign | classroomId, editionId | Admin, quản lý, giáo viên phụ trách |
| submit | classroomId, editionId | Học viên đang theo học |

Máy chủ lấy điểm từ LessonRun của người nộp. Phiên bản khác hoặc bài chưa hoàn thành không hợp lệ. Khóa dòng Branch trong giao dịch giúp đồng bộ thay đổi vai trò với ghi dữ liệu lớp.

Áp dụng 20261230030000_classroom và 20261230030100_seat_status trước API, sau đó cập nhật admin và web. Kiểm thử trên dữ liệu thử nghiệm bằng tests/integration/academy.mjs, tests/integration/studio.mjs và tests/e2e/browser.mjs. Nếu quay lui, giữ các bảng mới, tạm dừng thao tác phân quyền trong thời gian API cũ hoạt động và đối chiếu lại phân công trước khi mở lại.
