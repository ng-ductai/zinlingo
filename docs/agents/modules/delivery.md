# Jira và quy trình phát hành · B61037

V6.1 · devops · infrastructure · CI / Git · Không đổi

Phụ thuộc B61001

## B61038 · Kiểm tra cây Jira

Với vai trò kỹ sư, tôi cần kiểm tra cây jira để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Kiểm tra ID và quan hệ Epic, Story, Subtask.

Tiêu chí nghiệm thu
Không có ID trùng hoặc cha xuất hiện sau con.

Ca cần kiểm tra thêm
Đảo ngược hai dòng liên quan.

## B61040 · Thử nhập Jira

Với vai trò kỹ sư, tôi cần thử nhập jira để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Dùng một lô thử trên project trống.

Tiêu chí nghiệm thu
Các liên kết cha con khớp CSV sau nhập.

Ca cần kiểm tra thêm
Kiểm tra tên Subtask khác chính tả.

## B61042 · Xuất bản GitHub

Với vai trò kỹ sư, tôi cần xuất bản github để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Xác nhận chủ repo và nhánh trước thao tác push.

Tiêu chí nghiệm thu
SHA từ remote trùng bản được duyệt, không ghi đè lịch sử.

Ca cần kiểm tra thêm
Remote có commit độc lập.

## B61044 · Chuẩn bị CI

Với vai trò kỹ sư, tôi cần chuẩn bị ci để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Chạy bộ test nâng cấp và kiểm tra quyền CMS.

Tiêu chí nghiệm thu
Lỗi migration hoặc sai quyền làm CI thất bại.

Ca cần kiểm tra thêm
Tạm dùng fixture trả HTTP 200 cho khách.
