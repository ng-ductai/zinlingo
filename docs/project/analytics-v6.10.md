# LINGO-410 · Báo cáo học tập

Mở Phân quyền chi nhánh, chọn chi nhánh và lớp, rồi chọn Báo cáo học tập. Admin xem mọi lớp, quản lý xem trong chi nhánh phụ trách, giáo viên xem lớp được phân công. GET /api/v1/classrooms/:id/report kiểm tra quyền trên máy chủ mỗi lần đọc. Học viên không truy cập được báo cáo.

## Cách đọc

- Tỷ lệ nộp bằng số kết quả đã chia sẻ chia cho số học viên đang trong lớp nhân số phiên bản bài tập còn hoạt động. Ví dụ 2 học viên và 3 bài có 6 lượt cần nộp. Bài lưu trữ vẫn có trong lịch sử lớp nhưng không tính vào báo cáo.
- Mỗi học viên có tối đa một kết quả mỗi phiên bản trong lớp. Điểm trung bình và biểu đồ chỉ tính kết quả đã nộp, kể cả 0. Dấu gạch ngang biểu thị chưa có dữ liệu.
- Bộ lọc theo dõi hiển thị học viên còn thiếu bài và chưa từng nộp hoặc đã ít nhất 168 giờ không có bài nộp mới hay cải thiện điểm. Người mới vào lớp có thể xuất hiện ngay trong nhóm chưa nộp. Đây là gợi ý để giáo viên hỏi thăm, không đo thời gian tự học.
- Mốc thời gian trước V6.10 là lần nộp đầu tiên do V6.9 không ghi thời gian tăng điểm. Từ V6.10, nộp lại cùng điểm giữ nguyên mốc. Thời gian hiển thị theo giờ Việt Nam.
- Xuất Excel cả lớp tải lại dữ liệu và kiểm tra quyền. Bốn trang tính gồm Tổng quan, Học viên, Bài tập và Điểm. Dùng cột Phiên bản để đối chiếu bài. Tệp chứa tên tài khoản và điểm, chỉ lưu ở nơi giới hạn người truy cập. Tệp đã tải không bị thu hồi khi đổi quyền.

## Vận hành

Dùng schema V6.9, cập nhật API trước admin. Khi quay lui, phục hồi admin trước API. Xuất tệp trong trình duyệt, chưa phân trang. Kiểm thử bằng tests/unit/analytics.test.mjs, tests/integration/studio.mjs và tests/e2e/browser.mjs.
