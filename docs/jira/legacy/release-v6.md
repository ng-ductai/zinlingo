# Đối chiếu V6 với backlog V5.1

Các ID dưới đây là số tạm trong CSV, không phải khóa Jira đã tạo.

| ID | Bằng chứng và phạm vi |
|---|---|
| 2 | scripts/check-backlog.py kiểm tra cấu trúc. Chưa nhập vào site. |
| 4 | Kiểm tra git fsck và ZIP trước bàn giao. |
| 6 | Chờ CI trên GitHub. |
| 9, 11 | Hồ sơ và đổi mật khẩu có kiểm thử API. |
| 13 | Khôi phục email còn mở. |
| 16, 18, 20 | Chọn trình độ, gợi ý và lộ trình đã có. Bài gợi ý chỉ là mẫu. |
| 23, 25 | Danh mục và ba phần luyện. Cần nghe thử trên thiết bị thật. |
| 27 | CMS và xuất bản phiên bản chưa có. |
| 30, 32, 34, 36 | Kiểm tra lưu từng câu, truy cập theo tài khoản, tiến độ 33% sau hai lượt cùng bài. |

Đã chạy build 4 ứng dụng, unit test, kiểm tra ranh giới, API trên PGlite và Redis, kiểm thử thành phần React trong DOM mô phỏng, Helm lint và render dev/prod, Compose config. Chưa chạy Docker stack, cụm Kubernetes hay trình duyệt thật. Chạy lại tests/e2e/academy.mjs bằng Playwright với web trên localhost:3000. Kiểm tra hai chiều rộng 390 và 1366, ngôn ngữ, thiết bị âm thanh và thao tác bằng bàn phím trước công bố.
