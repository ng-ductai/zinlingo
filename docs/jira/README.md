# Nhập Jira Cloud

Dùng [CSV import](https://support.atlassian.com/jira-cloud-administration/docs/import-data-from-a-csv-file/) dành cho quản trị, thử trên dự án Scrum trống trước. Chọn UTF-8, dấu phẩy, bao chuỗi bằng dấu ngoặc kép. Chọn đúng project đích. Bật Epic, Story, Task và Sub-task. Ghép từng cột cùng tên. Với giao diện cũ ghép Work item ID với Issue ID, Work type với Issue Type. Parent tham chiếu ID nội bộ trong CSV. Không gán cột ID thành issue key. Map Priority và Work type theo giá trị của site. Nếu Jira yêu cầu Epic Name, ánh xạ thêm Summary cho trường này khi được hỗ trợ.

Xem trước phân cấp và số dòng trước khi xác nhận. Nếu thiếu Parent, dừng và kiểm tra quyền nhập quản trị hoặc cấu hình phân cấp. Không nhập lại cùng CSV vào dự án đã có dữ liệu. Mọi dòng để trạng thái mặc định cho bước đối chiếu, kể cả phần đã có code. Lọc theo nhãn lingo-v6 và đối chiếu kiểm thử trước khi đóng. Sprint chỉ là đề xuất, chưa tạo trên Jira.
