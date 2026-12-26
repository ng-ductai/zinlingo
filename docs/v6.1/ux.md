# Điều hướng và hệ thống thiết kế

| Giao diện | Hành trình hiện tại | Xử lý ngoại lệ |
|---|---|---|
| Learn | Trang chủ → Giáo trình → cấp độ → bài → từng phần → lịch sử | Yêu cầu đăng nhập trước khi nộp. Bài gỡ cho xem lịch sử và hoàn tất lượt dở |
| Media | Trang chủ → Media → tập → lời thoại → Luyện bài này | Chưa có tập hiển thị trạng thái trống. Không có video thì ẩn liên kết |
| Studio | Admin → Zinlingo Studio → tạo hoặc tìm mã → nháp → duyệt → xuất bản | Xung đột phiên bản yêu cầu tải lại. Trả về nháp để tiếp tục chỉnh |

Các tab hiện dùng trạng thái React tại /, chưa có URL riêng cho từng tập. Mục tiêu sau đó là /{locale}/learn/{key}, /{locale}/media/{series}/{episode}, /admin/studio/{key}. Dùng key ổn định và slug có redirect. Không dùng tên dịch làm khóa.

Dùng token trong packages/design-tokens/theme.css và Button dùng chung. Cỡ chữ nội dung 15–16 px, khoảng cách bội số 4 px, trạng thái có nhãn chữ. Studio chia danh sách và biểu mẫu, chuyển một cột ở 750 px. Media dùng lưới cấp độ hiện có, cho ẩn dịch độc lập. Trước phát hành kiểm tra tab, focus, tương phản hai theme, thao tác cảm ứng, tiếng Việt dài và chiều rộng 390/1366.

V7.1 ưu tiên luyện câu trong chế độ tập trung. Cho nhập theo từ hoặc tự do, không cướp phím khi đang gõ IME. IPA và màu từ loại sau nộp có nhãn chữ. Lưu lỗi riêng và cho ôn đúng phần từ lịch sử.
