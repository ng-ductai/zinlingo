# Zinlingo UI

Nguồn chuẩn là packages/ui/theme.css và packages/ui/index.tsx. Web dùng thêm Tailwind CSS. Admin tái sử dụng CSS và component. Không cần tải font ngoài để hoạt động.

| Token | Cách dùng |
| --- | --- |
| --brand / --bright | Nút chính xanh lục đậm và tiến độ xanh sáng |
| --secondary / --accent | Điểm nhấn tím và viền focus vàng |
| --bg / --panel / --line | Nền trang, thẻ, đường phân cách |
| --ink / --muted | Văn bản chính và phụ |
| --s / --r / --large | Đơn vị 4px, góc điều khiển 12px, góc thẻ 24px |

Logo, Button và Modal là component dùng chung. Dùng button thật, nhãn cho input, dialog gốc hỗ trợ Escape, chiều rộng thẻ theo lưới 4 hoặc 2 cột. Các điểm chuyển bố cục ở 1080, 850 và 600px. Màn hình học có sáng, tối, theo hệ thống. Admin mặc định sáng. Không gán màu đơn lẻ làm dấu hiệu đúng/sai.

Để thêm nhãn, thêm cùng khóa cho vi và en trong packages/i18n/index.ts và chạy pnpm test. Bản dịch nghĩa từ vẫn là tiếng Việt. Chủ đề có mã số cố định 0–3 trong seed, bộ kiểm tra dữ liệu và giao diện.

## V6.2

Logo SVG dùng chung trong packages/ui. Linh vật Pip ở apps/web/public/pip.webp là ảnh trang trí, để alt trống. Tiêu đề dùng --display, nhịp dọc dùng --space-section, thẻ dùng --surface-radius và --surface-shadow. Ghép --mint với --on-mint trong cả ba chế độ màu. Không dùng riêng màu sắc để mô tả tiến độ.

Trang chủ dùng apps/web/app/home.css. Ở chiều rộng tối đa 1160px, điều hướng xuống hàng riêng. Từ 760px trở xuống, ảnh đứng trên tiêu đề, thống kê xếp một cột. Cần kiểm tra focus khi Tab, Escape, tiếng Việt và tiếng Anh ở 390px và 1366px trước mỗi lần phát hành.
