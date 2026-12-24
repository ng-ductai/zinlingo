# Báo cáo xác minh 6.1

- Đã build 4 ứng dụng, chạy kiểm tra TypeScript, Prisma validate, ranh giới module, 11 unit test và kiểm tra CSV.
- PostgreSQL nhúng PGlite chạy được migration từ dữ liệu V6 có lượt học. API NestJS và Redis cục bộ đã kiểm tra phân quyền, kiểm duyệt, bản sửa lỗi thời, gỡ khi có nháp, chấm theo bản cũ, thanh toán mô phỏng và hồ sơ.
- React trên DOM mô phỏng với API thật đã thử nhập kịch bản, duyệt, công bố, đọc tập và chọn mã bài. Luồng học riêng đã thử tiếp tục, học lại và tính tiến độ. Chưa xác minh trình duyệt thật, phát âm, tệp VTT trong trình dựng hoặc tải thực tế.
- Compose config và Helm lint/render dev, prod đạt. Chưa triển khai Docker stack, Kubernetes, GitHub Actions hay nhập site Jira. Cần kiểm tra PostgreSQL thật trên bản sao trước production.
