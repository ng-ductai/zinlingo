# Thiết kế

Plan lưu VND nguyên, hạn mức null nghĩa là không giới hạn. Purchase chụp giá từ server. Một Subscription ứng với một đơn được duyệt. PaymentEvent ghi người duyệt và chuyển trạng thái. UsageCounter đếm theo UTC+7. CreditEntry là sổ cộng/trừ theo kỳ. Hạn mức đọc tại thời điểm luyện. Số lượt bổ sung cấp theo số tháng ngay lúc duyệt, hết hiệu lực khi hết kỳ. Không có cộng dồn sang kỳ mới. Lượt đã dùng trong ngày tiếp tục tính khi đổi gói.
