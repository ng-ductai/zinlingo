# Zinlingo · Quy chuẩn nhận diện V6.2

Zinlingo là thương hiệu học ngoại ngữ của Zinisoft. Viết liền, viết hoa chữ Z. Giữ nguyên tên trong cả hai ngôn ngữ.

| Bề mặt | Cách dùng |
|---|---|
| Zinlingo Learn | Trang học, giáo trình và dashboard |
| Zinlingo Media | Thư viện học theo tập, podcast và video |
| Zinlingo Studio | CMS biên tập và xuất bản |
| Zinlingo API | Tài liệu dịch vụ |
| Zinlingo AI, Plus, Kids, Business, Academy | Tên dự kiến cho các sản phẩm mở rộng, chưa phải thông báo ra mắt |

Khẩu hiệu tiếng Việt là “Học tự nhiên. Nói tự tin.” Bản tiếng Anh là “Learn naturally. Speak confidently.”

Logo trong packages/ui/index.tsx đi cùng linh vật Pip. Không kéo giãn biểu tượng. Dùng apps/web/app/icon.svg và apps/admin/public/zinlingo.svg cho tab trình duyệt. Xem [hệ thống thiết kế](design-system.md) để dùng màu và khoảng cách.

## Kênh dự kiến

Tên miền chính dự kiến là zinlingo.com. Dùng app, studio, api và media làm tên miền con khi đã cấu hình DNS và HTTPS. Ưu tiên @learnzinlingo cho YouTube, Facebook, Instagram và TikTok. Chưa xác nhận quyền sở hữu các địa chỉ này. Không đưa liên kết chưa xác thực lên giao diện.

## Tương thích

Repository đích là ng-ductai/zinlingo. Workspace dùng @zinlingo. Dùng tên hiển thị Zinlingo trong Jira và giữ nguyên khóa LINGO. Giữ nhãn phiên bản và tham chiếu B61001–B61396 để đối chiếu dữ liệu đã nhập.

Giữ cookie lingo, khóa lingo-v2, hàm SQL, lịch sử migration và nguồn quyền sử dụng của nội dung đã xuất bản. Các định danh triển khai, queue, bucket, metrics, UID dashboard và tên công cụ nội bộ vẫn tương thích V6.2. Khi tiếp tục chạy Compose trên dữ liệu cũ, dùng lại tên dự án Compose trước đây để tránh tạo bộ volume mới.
