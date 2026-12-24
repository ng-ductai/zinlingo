# Kho học liệu dùng chung · B61010

V6.1 · database · packages/database/prisma · GET /academy · Content, Edition, LessonRun

Phụ thuộc B61001

## B61011 · Nâng DB V6

Với vai trò biên tập viên, tôi cần nâng db v6 để hoàn thành mục tiêu “Kho học liệu dùng chung”.

Yêu cầu kỹ thuật
Chạy migration trên bản sao có lượt học dở.

Tiêu chí nghiệm thu
18 bản đầu hoạt động, mỗi lượt trỏ đúng mã @1.

Ca cần kiểm tra thêm
Chèn mã bài không tồn tại trước khi nâng.

## B61013 · Giữ đáp án theo phiên bản

Với vai trò biên tập viên, tôi cần giữ đáp án theo phiên bản để hoàn thành mục tiêu “Kho học liệu dùng chung”.

Yêu cầu kỹ thuật
Tra editionId của lượt trước khi chấm.

Tiêu chí nghiệm thu
Đổi đáp án bản mới vẫn chấm lượt cũ theo bản gốc.

Ca cần kiểm tra thêm
Gửi bản cũ khi bắt đầu lượt mới.

## B61015 · Bảo vệ bản công khai

Với vai trò biên tập viên, tôi cần bảo vệ bản công khai để hoàn thành mục tiêu “Kho học liệu dùng chung”.

Yêu cầu kỹ thuật
Ràng buộc duy nhất theo mã bài đang active.

Tiêu chí nghiệm thu
Hai lần xuất bản đồng thời chỉ một lần thành công.

Ca cần kiểm tra thêm
Gửi hai request cùng version.

## B61017 · Kiểm tra gỡ nội dung

Với vai trò biên tập viên, tôi cần kiểm tra gỡ nội dung để hoàn thành mục tiêu “Kho học liệu dùng chung”.

Yêu cầu kỹ thuật
Ngừng liệt kê bản đã gỡ và giữ ảnh chụp lượt cũ.

Tiêu chí nghiệm thu
Bài biến mất trên cả hai danh mục, lịch sử còn đọc được.

Ca cần kiểm tra thêm
Tiếp tục lượt trước khi gỡ.
