# Lingo Web

Ứng dụng tự học tiếng Anh cho người Việt. Giao diện Việt và Anh, dữ liệu bài học gồm 40 từ chia thành 4 chủ đề. Bản dịch nghĩa từ vẫn là tiếng Việt khi chuyển giao diện sang tiếng Anh.

## Chạy tại máy

Cài Node.js 24.14 trở lên. Không cần cài gói npm hay máy chủ SQL riêng.

```sh
npm test
npm start
```

Mở http://localhost:3000 bằng đúng tên miền này để API chấp nhận Origin. Nếu dùng 127.0.0.1, chạy `ORIGIN=http://127.0.0.1:3000 npm start`. Kiểm thử qua cổng TCP riêng bằng `node tests/smoke.js`. Dùng `npm run dev` khi sửa mã.

## Học và lưu tiến độ

- Khách học bằng localStorage. Khi đăng ký, dữ liệu tài khoản bắt đầu riêng, không ghi đè dữ liệu khách. Tên gồm 3–32 chữ cái Latin không dấu, số, gạch ngang hoặc gạch dưới. Mật khẩu 10–128 ký tự.
- Bắt đầu buổi học để ôn thẻ đến hạn và học từ mới. Mục tiêu 15 từ khác nhau và 30 phút mỗi ngày. Thời gian được ước tính khi mở thẻ trong tab đang hiện. Ngày tính theo thiết bị.
- Lại sau 10 phút, Khó sau 1 ngày, Tốt gấp đôi khoảng cũ (3–365 ngày), Dễ gấp ba (7–730 ngày). Đây là lịch ôn đơn giản. Quiz tính điểm riêng từng lượt. Luyện nói tự đối chiếu với giọng mẫu, không thu âm hay chấm điểm.
- Chọn VI/EN để đổi ngôn ngữ. US/UK yêu cầu giọng đọc của trình duyệt. Phiên âm IPA trong dữ liệu là giọng Mỹ. Tìm kiếm bằng tiếng Anh hoặc nghĩa tiếng Việt có dấu.
- Nếu hai tab cùng sửa, bản ghi cũ bị từ chối. Tải lại để nhận dữ liệu máy chủ. Thay đổi chưa lưu trên tab cũ sẽ mất.

## Kiến trúc

JavaScript chạy trên Node.js và trình duyệt. Mô hình monolith phân lớp phù hợp một máy chủ, ít tác vụ ghi đồng thời.

| Thành phần | Trách nhiệm |
| --- | --- |
| server/main.js | Khởi tạo và truyền Repository vào Service, Service vào HTTP handler |
| server/http.js | Adapter HTTP, kiểm tra Origin, cookie, giới hạn 1 MiB và danh sách tệp công khai |
| server/service.js | Đăng ký, scrypt, phiên 7 ngày, kiểm tra dữ liệu, giới hạn thử đăng nhập |
| server/repository.js | Repository đóng gói SQL, SQLite WAL, cập nhật theo revision |
| public/account.js | API client, hàng đợi ghi, tài khoản khách và thống kê |
| public/app.js | Giao diện, lịch ôn và các hoạt động |
| public/translations.js | Từ điển nhãn VI/EN và lựa chọn ngôn ngữ |
| public/lessons.js | Nội dung tĩnh tin cậy, 10 dòng mỗi chủ đề, từ tiếng Anh là khóa |

GET /api/me trả phiên hiện tại. POST /api/register và /api/login nhận name, password. PUT /api/state nhận name, revision và state. POST /api/logout thu hồi phiên. Mọi thao tác ghi dùng JSON cùng origin. Bảng users lưu một snapshot JSON cho mỗi tài khoản. Bảng sessions chỉ lưu hash token. Khi cần phân tích lịch sử chi tiết hoặc chạy nhiều máy chủ, nên tách bảng lượt học và chuyển Repository sang PostgreSQL.

## Design system

Token trong public/style.css. Nền paper, chữ ink, nội dung phụ muted, hành động brand, trạng thái chọn mint. Bo góc r-sm cho điều khiển và r-lg cho thẻ. Dùng system-ui, chữ nội dung 16px, tiêu đề co giãn 26–36px. Thành phần dùng chung gồm .primary, .box, .grid, .row, .list, dialog và progress. Màn hình nhỏ chuyển lưới sang hai cột, bảng mục tiêu sang một cột. Hỗ trợ focus bàn phím, nhãn trường nhập và thông báo trạng thái.

## Triển khai

Cần Node.js và ổ đĩa bền vững cho data/. GitHub Pages chỉ phục vụ tệp tĩnh nên không chạy API này. Mặc định server chỉ lắng nghe loopback. Dùng reverse proxy HTTPS, đặt ORIGIN chính xác, ví dụ `ORIGIN=https://learn.example.org PORT=3000 npm start`. HOST có thể thay đổi theo hạ tầng. Sao lưu thư mục data khi đã dừng tiến trình hoặc dùng SQLite online backup. Không đưa dữ liệu lên Git.

Trước khi vận hành công khai, cấu hình giới hạn tần suất tại proxy theo IP thật (backend dùng địa chỉ kết nối trực tiếp), kiểm thử trình duyệt và tải, bổ sung khôi phục tài khoản và chính sách dữ liệu. Chỉ dùng bài học được kiểm duyệt vì giao diện tạo HTML từ dữ liệu tĩnh. Không có dịch máy, gia sư AI hay cổng thanh toán.
