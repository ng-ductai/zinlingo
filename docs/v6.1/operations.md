# Vận hành V6.1

## Chạy trên dữ liệu thử

1. Node 24, pnpm 10.18.3 và Docker Compose. Từ root chạy `node scripts/setup.mjs` nếu chưa có .env, sau đó `docker compose up -d --build`. Không dùng mật khẩu hoặc dữ liệu thật.
2. Mở http://localhost:3001, đăng nhập admin bằng ADMIN_PASSWORD trong .env. Mở Zinlingo Studio và nhập dữ liệu [ví dụ](../architecture/api-design.md). Chọn đúng một đáp án mỗi nhóm. Điền nguồn, mốc ms tăng dần từ 0, bật Media và dịch tất cả các câu. ID YouTube không bắt buộc.
3. Lưu nháp → Gửi duyệt → Xuất bản. Khi đang duyệt, dùng Trả về nháp để chỉnh. Nạp bản cũ rồi lưu, duyệt và xuất bản để khôi phục. Tải TXT/VTT từ nội dung đang mở trước khi chuyển bài. VTT suy ra điểm kết thúc từ câu sau, cộng 4 giây cho câu cuối. Kiểm tra lại khi dựng video.
4. Trong hồ sơ trình duyệt khác, mở http://localhost:3000 → Media → chọn tập → Luyện bài này. Đăng nhập trước khi nộp câu. Khởi tạo mới có 18 bài Learn nhưng chưa có tập Media. Chỉ xuất bản nội dung đã có quyền sử dụng.
5. Sửa một đáp án khi học viên đang học. Lượt cũ chấm theo edition ban đầu, lượt mới theo bản đang công bố. Học lại một phần qua Lịch sử dùng bản cũ. Làm lại toàn bài dùng bản hiện hành.

## Nâng và lùi phiên bản

Sao lưu PostgreSQL và thử phục hồi tách biệt. Nếu dùng V3 chưa có lịch sử Prisma, đọc docs/runbooks/billing.md trước. Với V6, kiểm tra mã LessonRun.lesson ngoài A1-1…C2-3. Dự án đã sửa học liệu trực tiếp phải lập bản chuyển đổi cho mã và nội dung riêng trước khi nâng. Migration mặc định đưa đúng 18 bài V6 gốc vào Edition.

Tạm dừng ghi, chạy `pnpm exec prisma migrate deploy --schema packages/database/prisma/schema.prisma` trên bản sao rồi kiểm tra số lượt cũ, editionId và quyền. Nâng API và web cùng đợt sau khi xác minh. Không chạy V6 ghi dữ liệu trên DB V6.1 vì V6 thiếu editionId bắt buộc. Nếu phải lùi, dừng ghi, lưu bản DB mới và phục hồi bản sao V6 cùng ứng dụng V6. Đối soát mọi lượt phát sinh sau thời điểm backup trước khi mở ghi lại.

## Kiểm tra

Chạy `node tests/integration/upgrade61.mjs` sau khi cài dependencies. Với API thử nghiệm đã seed trên 4000, chạy `TEST_API=http://127.0.0.1:4000 node --env-file=.env tests/integration/studio.mjs`. Bộ thử tạo tài khoản và bài riêng rồi lưu trữ bài. Không chạy trên production.

Chưa hỗ trợ đồng biên tập theo thời gian thực. Lưu trước khi chuyển bài. Khi xung đột, giữ bản sao văn bản và tải lại phiên bản mới. Trang quản trị tải cả lịch sử phiên bản nên cần phân trang khi tăng quy mô. Có thể gỡ phiên bản đang phát ngay cả khi bản sửa đang duyệt. Lưu lại nháp sau khi gỡ để bắt đầu vòng duyệt mới. Bản nháp là dữ liệu riêng của nhóm ADMIN. Không nhập bí mật hoặc dữ liệu học viên.
