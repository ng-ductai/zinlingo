# HTTP API V6.1

Tiền tố /api/v1. Các lệnh ghi từ trình duyệt dùng JSON và Origin được cấu hình, cookie lingo cùng site. API quản trị kiểm tra phiên và vai trò trên máy chủ.

| Phương thức và đường dẫn | Quyền | Kết quả |
|---|---|---|
| GET /admin/studio | ADMIN | Nháp, revision, trạng thái, 12 sự kiện gần nhất mỗi bài |
| POST /admin/studio | ADMIN | {key, version, stage} sau ghi |
| GET /media | Công khai | Mảng {key, edition, level, title, vi, video, segments} |
| GET /academy | Công khai | lessons có edition và test đầu vào |
| GET /academy/me | Tài khoản | profile và runs có snapshot riêng |
| PUT /academy/profile | Tài khoản | name, level, goal, minutes |
| POST /academy/placement | Công khai | Nhận sáu lựa chọn, trả score và level |
| POST /academy/answer | Tài khoản | id UUID, lesson, edition, index 0–2, answer, seconds 0–300 |
| POST /password | Tài khoản | current, next. Đổi xong thu hồi các phiên khác |

## Ví dụ tạo nháp

```json
{"key":"trip-01","version":0,"action":"save","level":"A1","draft":{"title":"Train tickets","vi":"Vé tàu","phrase":"a ticket","options":["một tấm vé","một chiếc túi"],"meaning":"một tấm vé","gap":"I _ a ticket.","words":["need","needs"],"right":"need","rights":"Zinlingo original","video":"","media":true,"segments":[{"ms":0,"speaker":"Mai","en":"I need a ticket.","vi":"Tôi cần một tấm vé."},{"ms":2600,"speaker":"Tom","en":"Where to?","vi":"Bạn đi đâu?"}]}}
```

Gửi tiếp {"key":"trip-01","version":1,"action":"review"} và sau khi kiểm tra {"key":"trip-01","version":2,"action":"publish"}. Edition đầu là trip-01@3. Có thể return từ REVIEW, archive khi còn edition công khai, save từ DRAFT, LIVE hoặc ARCHIVED. Mỗi lần dùng version mới nhất. Draft yêu cầu mã 2–48 ký tự chữ số hoặc gạch nối, đúng một dấu gạch dưới cho câu khuyết, video rỗng hoặc ID YouTube 11 ký tự, tối đa 60 dòng tăng dần từ ms 0. Hai đáp án khác nhau và đáp án đúng thuộc lựa chọn.

400 dữ liệu sai, 401 phiên không hợp lệ, 403 thiếu quyền, 409 bản lỗi thời hoặc chuyển trạng thái sai. Khi mất phản hồi đọc lại trước khi gửi. Mã lượt cũ được bảo toàn và máy chủ tra bản đã ghim kể cả khi bài gỡ. Với lượt mới, client V6.1 gửi edition để phát hiện nội dung thay đổi. Không dùng trường trả lời phiên cũ làm đáp án chuẩn cho bản mới.
