# Kiểm tra nghiệm thu

1. BILLING_MODE=off cho xem bảng giá, từ chối tạo hoặc duyệt đơn.
2. Chỉ admin xác nhận sandbox. Thay đổi giá hoặc đơn vị tiền trong yêu cầu duyệt bị từ chối. Khóa gửi lại cùng tài khoản và cùng yêu cầu trả về đơn cũ.
3. Duyệt lại không cộng gói hoặc credit lần hai. Không cho tạo hai kỳ đang hiệu lực. Không kích hoạt lại đơn đã hoàn.
4. Free cho 20 lượt ôn và 3 lượt đọc theo mỗi ngày. Premium và Pro không giới hạn thẻ. Hết lượt đọc theo trừ một credit nếu còn. Quiz và chép chính tả không bị tính hạn mức.
5. Client VI/EN ghi rõ thử nghiệm. Không có thông báo thu tiền thật. Kiểm thử trình duyệt, API NestJS và tranh chấp giữa nhiều kết nối PostgreSQL phải đạt trước khi triển khai.
