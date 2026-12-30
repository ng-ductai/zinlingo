# LINGO-411 · Quản lý phiên bản Zinlingo

## Kiểm tra bản đang chạy

Web và admin hiển thị phiên bản đã đóng gói ở cuối trang. Admin có lịch sử phiên bản. Mỗi giao diện đọc /version.json của chính nó khi mở trang, quay lại tab và sau mỗi 5 phút khi tab đang hiển thị. Nếu có bản mới hơn, người dùng tự chọn thời điểm tải lại để tránh mất bài đang làm. Các bản web trước 6.11 chưa có cơ chế này.

GET /api/v1/version và Swagger dùng cùng số phiên bản sản phẩm. Worker trả GET /version trên cổng probe nội bộ 4001. API v1 là thế hệ giao diện. Bài học vẫn gắn Edition và editionId, còn database dùng Prisma migrations. Đối chiếu SHA của tag bằng git rev-parse 'v6.10.0^{commit}' rồi kiểm tra digest thật của từng image đang chạy.

## Chuẩn bị bản tiếp theo

Nguồn chính là packages/config/releases.json theo thứ tự mới nhất trước. Dòng đầu là bản đang phát triển hoặc đã phát hành. Kiểm tra trạng thái công bố trên GitHub Releases. Đọc CHANGELOG.md để xem tiêu đề và liên kết Jira.

1. Tạo Jira Release trên LINGO, gắn Fix versions cho ticket, lấy số ID trong URL. Trên nhánh tính năng đã commit, chạy git fetch origin --tags. Thay các giá trị minh họa dưới đây bằng tiêu đề, ID và mã ticket thật.
2. Chạy lệnh chuẩn bị một lần. Chế độ auto đọc các commit ngoài merge kể từ tag hiện tại. BREAKING CHANGE hoặc dấu ! trước dấu hai chấm của loại commit tăng major, feat tăng minor, còn lại tăng patch. Có thể chỉ định major, minor hoặc patch thay cho auto.
3. Kiểm tra thay đổi trước khi commit. Lệnh sinh đồng thời changelog, package gốc, bốn ứng dụng, hai tệp version.json và Helm. CI chặn sai lệch. Sau đó mở PR vào develop và PR từ develop sang main.

~~~sh
node scripts/release.mjs prepare auto 'Tên bản mới' 12345 LINGO-999
node scripts/release.mjs check
node scripts/release.mjs notes
git diff
~~~

## Công bố

Chọn Release Zinlingo trong GitHub Actions trên main. Mặc định chỉ xem trước. Bật publish để tạo GitHub Release với ghi chú tự sinh và liên kết Jira. Hoặc từ checkout main sạch, chạy node scripts/publish.mjs để xem trước và thêm --publish khi công bố. Cả hai cách kiểm tra SHA main, hai workflow push và tag trùng. Công bố qua token nội bộ Actions có thể không tạo lượt CI mới trên tag. Kiểm tra SHA tag khớp commit đã qua CI.

Sau khi xác minh tag, gắn URL GitHub Release vào Related work của Jira, kiểm tra ticket Done rồi chuyển phiên bản Jira sang Released. Bước này dùng tài khoản Jira của người vận hành. Repo không lưu thông tin xác thực Jira.

## Đóng gói và quay lui

Build release images chạy riêng trên main khi tag đúng SHA, đẩy cả tag SHA và số phiên bản. Helm production mặc định lấy số phiên bản, dev dùng local và dev. Xác minh image đã tồn tại trước khi nâng cấp, ưu tiên ghi đè tag bằng SHA đã kiểm tra. GitHub Release không triển khai production.

Dùng helm history để chọn revision superseded từng chạy thành công trước revision đang chạy. Ví dụ xem trước trên context staging, namespace lingo, revision 3.

~~~sh
sh scripts/rollback.sh staging lingo 3
~~~

Chỉ thêm --apply khi đã xác nhận context, image, sao lưu và tương thích schema. Kiểm tra lại probe, phiên bản và smoke test. Script không hoàn tác database. Với GitOps, revert cấu hình trong Git theo docs/runbooks/kubernetes.md. Nếu cần quay lui từ 6.11 về 6.10, bản cũ chưa có endpoint phiên bản và chưa đồng bộ số Helm. Dùng digest đã xác minh thay vì suy đoán từ chart cũ.
