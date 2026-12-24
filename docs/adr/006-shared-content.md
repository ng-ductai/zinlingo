# ADR 006 · Một nguồn nội dung cho ba giao diện

Quyết định giữ modular monolith. Studio sở hữu bản nháp, quyền biên tập và luồng công bố. Learn đọc phép chiếu bài học, Media đọc phép chiếu lời thoại. Cả hai dùng PostgreSQL và mã Edition. Tránh lưu ba bản ghi có thể lệch nhau.

Mỗi thao tác so phiên bản trong giao dịch, ghi sự kiện và đổi cờ công khai cùng lúc. Khi hai người sửa cùng phiên bản, một người phải tải lại. Việc chỉnh nháp sau phát hành vẫn giữ bản cũ. Bản JSONB bất biến về nội dung tại lớp service giúp đọc lại cả bài theo lịch sử. Dữ liệu cấu trúc lặp lại lớn hơn so với chuẩn hóa. Chuyển sang bảng riêng khi cần tìm theo token, tái sử dụng đoạn hoặc quản lý dịch nhiều ngôn ngữ.

Trước mở rộng: phân trang danh mục và lịch sử, tách đường đọc danh sách khỏi nội dung chi tiết, quản lý quyền tài sản, thêm vai trò duyệt độc lập. Tác vụ dài chuyển sang worker sau khi xác định chính sách retry và quyền xuất bản.
