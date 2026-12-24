# Quản lý khóa và bài · B61064

V7.0 · admin · apps/admin/src/features · PUT /admin/courses/{id} · Course, Unit, UnitItem

Phụ thuộc B61019

## B61065 · Tạo khóa đa ngôn ngữ

Với vai trò biên tập viên, tôi cần tạo khóa đa ngôn ngữ để hoàn thành mục tiêu “Quản lý khóa và bài”.

Yêu cầu kỹ thuật
Tách ngôn ngữ học với ngôn ngữ UI.

Tiêu chí nghiệm thu
Hai khóa khác locale có đường dẫn riêng.

Ca cần kiểm tra thêm
Trùng slug trong một locale.

## B61067 · Sắp xếp chương

Với vai trò biên tập viên, tôi cần sắp xếp chương để hoàn thành mục tiêu “Quản lý khóa và bài”.

Yêu cầu kỹ thuật
Lưu thứ tự trong một giao dịch.

Tiêu chí nghiệm thu
Tải lại giữ thứ tự bài đã chọn.

Ca cần kiểm tra thêm
Hai người sắp xếp cùng lúc.

## B61069 · Điều kiện mở bài

Với vai trò biên tập viên, tôi cần điều kiện mở bài để hoàn thành mục tiêu “Quản lý khóa và bài”.

Yêu cầu kỹ thuật
Khai báo bài tiên quyết.

Tiêu chí nghiệm thu
Bài chỉ mở khi đã đạt điều kiện hoặc được miễn.

Ca cần kiểm tra thêm
Tạo chu trình A phụ thuộc B và B phụ thuộc A.

## B61071 · Bảo toàn tiến độ

Với vai trò biên tập viên, tôi cần bảo toàn tiến độ để hoàn thành mục tiêu “Quản lý khóa và bài”.

Yêu cầu kỹ thuật
Cố định mẫu số theo phiên bản khóa đã đăng ký.

Tiêu chí nghiệm thu
Thêm bài mới không làm giảm tiến độ khóa cũ.

Ca cần kiểm tra thêm
Khóa trống không chia cho 0.
