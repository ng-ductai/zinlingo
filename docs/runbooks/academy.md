# Zinlingo Web V6 · Tài liệu lịch sử

Với V6.1 xem [Studio và nâng cấp](../v6.1/operations.md).

## Khởi động

Cài mới từ thư mục gốc bằng node scripts/setup.mjs rồi docker compose up -d --build. Mở http://localhost:3000. Với DB cũ, sao lưu, thử trên bản sao rồi áp dụng migration 20261222010000_academy sau V4 bằng pnpm exec prisma migrate deploy --schema packages/database/prisma/schema.prisma. Cơ sở dữ liệu chưa có lịch sử migration cần xem billing.md. Khi rollback ứng dụng giữ nguyên hai bảng mới. Chưa có image V6 được phát hành, thay image tag bằng bản đã build trước khi chạy Helm.

## Học lần đầu

Chọn Giáo trình. Khách xem được danh mục, cần đăng nhập để làm bài. Sau đăng ký mở Hồ sơ học tập, chọn mục tiêu, số phút và trình độ. Có thể thử 6 câu ngữ pháp để nhận gợi ý. Kết quả 0–1 gợi ý A1, 2 gợi ý A2 và tăng dần đến 6 gợi ý C2. Đây là bộ câu mẫu chưa được chuẩn hóa. Chọn Lưu hồ sơ. Đổi mật khẩu ở cuối hồ sơ sẽ đăng xuất các phiên khác.

## Tiến độ

- Lộ trình ưu tiên bài dở gần nhất, sau đó bài chưa xong cùng trình độ. Tự chọn bài cho phép lọc theo cấp độ hoặc tìm theo tên, cụm từ.
- Mỗi cấp có ba bài mẫu. Một bài có ba phần từ vựng, điền từ và nghe chép bằng giọng trình duyệt. Dùng Xem lời thoại khi thiết bị thiếu giọng đọc. Mục tiêu phút dùng thời gian ước tính tối đa 300 giây mỗi câu. Bộ đếm thẻ từ độc lập.
- Máy chủ lưu sau từng câu đã nộp. Trả lời sai vẫn tính đã luyện. Phần trăm bằng tổng số phần đã hoàn thành tốt nhất của từng bài chia 9, làm tròn. Tạm thoát trước khi nộp câu đầu chưa tạo lịch sử.
- Lịch sử xếp theo thời điểm cập nhật lượt, hiển thị giờ Việt Nam. Mở Câu trả lời để xem lại và luyện riêng từng phần. Ôn riêng chấm tại chỗ, không lưu lượt mới. Học lại trọn bài tạo lượt mới ngay khi nộp câu đầu. Nếu đang dở, cần hoàn tất lượt đó trước. Lịch sử chỉ tính bài V6, không tự chuyển dữ liệu khách hay lượt thẻ từ V5.

## Giới hạn phát hành

Nội dung mẫu quản lý trong apps/api/src/modules/academy/catalog.ts. Không đổi ID, thứ tự hay đáp án bài đã phát hành. Lịch sử hiện tải toàn bộ lượt của một người, cần phân trang trước khi dữ liệu lớn. Chưa có CMS biên tập khóa học, OAuth, email khôi phục, chứng chỉ hay thanh toán thật. Các mục chưa triển khai vẫn nằm trong backlog.
