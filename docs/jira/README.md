# Nhập backlog Zinlingo V6.2

[Campus ERP v6.18–7.0 · roadmap, thiết kế và 68 ticket Jira](../project/roadmap-v7.md) — kế hoạch riêng cho trung tâm, chưa phát hành.

Tên hiển thị đề xuất là **Zinlingo**. Giữ nguyên Jira key **LINGO** trên ngductai.atlassian.net. Chưa gửi dữ liệu lên Jira. Không sửa LINGO-1 đến LINGO-3. CSV không có cột Work item key và không cập nhật ticket có sẵn. Các số 61001–61396 là tham chiếu tạm trong lần nhập.

Nếu đã nhập đủ 360 mục V6.1, chỉ dùng import/06-ui-v62.csv. Kiểm tra bằng `project = LINGO AND labels = "lingo-v6-2"` trước khi nhập để tránh trùng. Các nhóm S41–S44 được nối cuối để giữ ID, có thể ưu tiên trước V7.

Nếu đã nhập 396 mục, không nhập lại CSV. Đổi tên hiển thị trong Details, giữ Space key LINGO. Đối chiếu mã B trong Description với ticket thực tế trước khi cập nhật Summary và Description. Không dùng số tham chiếu CSV làm số ticket.

## Hai cách nhập loại trừ nhau

- Khuyến nghị nhập lần lượt sáu tệp trong import/. Lô 01 có 9 dòng để xác minh giao diện, sau đó nhập 02 (36), 03 (135), 04 (108) , 05 (72) và 06 (36). Mỗi lô giữ nguyên các cây cha con. Nếu đã thử lô 01 thành công trong LINGO, tiếp tục bằng 02.
- Hoặc dùng backlog.csv một lần cho toàn bộ 396 mục. Không kết hợp với sáu lô. Không nhập planning.csv, legacy/crosswalk.csv hoặc bản 79 mục cũ.

Nếu đã dùng CSV 79 mục, dừng trước khi nhập. Dùng legacy/crosswalk.csv để tìm Epic tương ứng, rà lại các việc con, loại các mục đã tồn tại và xác minh lại Parent. Đối chiếu này theo phạm vi, không đảm bảo tương đương từng ticket.

## Thực hiện

1. Sao lưu danh sách hiện tại. Dùng trình nhập CSV quản trị Jira Cloud có hỗ trợ phân cấp và chọn dự án đã có. Xem [Atlassian](https://support.atlassian.com/jira-cloud-administration/docs/import-data-from-a-csv-file/). Chọn UTF-8, dấu phẩy và dấu nháy kép bao chuỗi nhiều dòng. Thử trên dự án trống tương đương nếu cần.
2. Ánh xạ Work item ID → Work item ID (Issue ID ở giao diện cũ), Parent → Parent, Work type → Work type, Summary → Summary, Description → Description, Priority → Priority, Labels → Labels, Story point estimate → trường ước lượng điểm của team-managed. Trường điểm có thể bỏ qua nếu không khả dụng, giữ bản planning.csv để cập nhật sau.
3. Ghép Epic, Story, Task, Subtask với đúng loại trong space. Đối chiếu High, Medium. Nếu không thấy Parent hoặc không thể chọn space hiện hữu, dừng trước khi xác nhận và kiểm tra quyền nhập với quản trị viên. Không tự tạo space LINGO thứ hai.
4. Kiểm tra lô đầu có 1 Epic, 4 Task và 4 Subtask. Mở một Task để đọc đủ các dòng tiếng Việt và tiêu chí, xác minh Parent và điểm. Nếu có lỗi một phần, xuất log, tìm tham chiếu B trong Description và chỉ bổ sung dòng thiếu sau khi sửa liên kết. Không nhập lại nguyên lô.
5. Sau nhập kiểm tra bằng JQL `project = LINGO AND labels = "lingo-v6-1"` (45 mục nếu chưa có ticket khác dùng nhãn này). Tổng 44 Epic, 156 Story, 20 Task, 176 Subtask. Đối chiếu bằng danh sách tìm kiếm vì Board có thể ẩn Subtask.
6. Phiên bản là nhãn. Sprint, phụ thuộc, tên nhánh, vai trò và ước tính là kế hoạch. Không tự tạo liên kết blocks, sprint, người dùng hay release thật. Thay mã B bằng Jira key thật khi tạo branch. Sau khi xác minh bằng chứng mới chuyển Done. Nhóm V6.2 có cả việc triển khai và kiểm tra các phiên bản trước.

## Cập nhật

Sửa plan.txt theo mẫu hiện tại, chạy python3 scripts/build-backlog.py rồi python3 scripts/check-backlog.py. Sau khi nhập thật, đóng băng bản dùng để nhập và lưu bảng ánh xạ B → Jira key riêng. Không dùng ID tạm làm khóa cập nhật. Xem epics.md, sprint-plan.md và ../v6.1/agent-index.md.
