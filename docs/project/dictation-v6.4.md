# Zinlingo V6.4 – Nghe chép chính tả

Mở Giáo trình → Nghe chép chính tả. Chọn câu theo thứ tự bài và mốc trong phiên bản Studio đang xuất bản. Nút nghe dùng giọng tiếng Anh của trình duyệt, hủy lượt trước khi phát lại. Câu khó lưu trên thiết bị theo tài khoản và phiên bản. Bản nháp giữ trong màn hình luyện tập. Không thay đổi điểm khóa học.

- LINGO-104 — Thử phát liên tục, đổi câu rồi quay lại, lọc và bỏ dấu sao.
- LINGO-88 — Space tiến, Backspace ở ô trống lùi, Enter chấm. Không bắt phím trong lúc IME ghép chữ.
- LINGO-89 — Gợi chữ đầu, hiện độ dài, ô đều nhau, nhập tự do không gợi ý. Đổi mức giữ bản nháp.
- LINGO-90 — Sau khi chấm, đọc nhãn từ loại cả khi tắt màu. Bộ chú giải Anh–Việt và IPA Mỹ dành cho bài mẫu. Từ ngoài bộ hiển thị trạng thái thiếu dữ liệu.
- LINGO-96 — POST /api/v1/grading/attempts nhận edition, index tính từ 0 và answer tối đa 600 ký tự. API lấy đáp án từ phiên bản đang hoạt động, bỏ dấu câu, chuẩn hóa nháy đơn và hoa thường. Điểm là 100 nhân với một trừ khoảng cách chỉnh sửa chia độ dài dãy từ dài hơn, làm tròn. Không lưu đáp án. Phiên bản cũ trả 409.

Kiểm thử bằng node --test tests/unit/*.test.mjs và workflow Zinlingo CI (tests/integration/academy.mjs, tests/e2e/academy.mjs). Playwright mô phỏng bộ phát để kiểm tra hủy và phát lại. Nghe thực tế phụ thuộc giọng cài trên thiết bị. Triển khai API trước web, không cần thay đổi schema.
