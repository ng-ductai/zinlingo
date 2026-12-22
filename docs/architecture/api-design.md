# Hợp đồng V6

Các route nằm dưới /api/v1. GET academy đọc danh mục công khai, GET academy/me trả hồ sơ và lịch sử của phiên. PUT academy/profile thay thế hồ sơ. POST academy/placement trả gợi ý. POST academy/answer gửi mã bài, lượt, chỉ số và lựa chọn. Gửi cùng dữ liệu không ghi thêm. HTTP 400 cho đầu vào sai, 401 cho phiên hết hạn, 409 khi thứ tự không còn hợp lệ.
