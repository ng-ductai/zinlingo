# Cổng thanh toán thật · B61307

V9 · billing · apps/api/src/modules/billing · POST /payments · Purchase, PaymentEvent

Phụ thuộc B61046

## B61308 · Khởi tạo giao dịch

Với vai trò quản trị viên, tôi cần khởi tạo giao dịch để hoàn thành mục tiêu “Cổng thanh toán thật”.

Yêu cầu kỹ thuật
Lấy giá từ máy chủ, tách khóa thử và thật.

Tiêu chí nghiệm thu
Không nhận giá do trình duyệt sửa.

Ca cần kiểm tra thêm
Gửi trùng mã tạo đơn.

## B61310 · Nhận webhook

Với vai trò quản trị viên, tôi cần nhận webhook để hoàn thành mục tiêu “Cổng thanh toán thật”.

Yêu cầu kỹ thuật
Kiểm tra chữ ký, mã đơn, tiền tệ và số tiền.

Tiêu chí nghiệm thu
Sự kiện hợp lệ chỉ cấp quyền đúng một lần.

Ca cần kiểm tra thêm
Sự kiện đến không theo thứ tự.

## B61312 · Đối soát tiền

Với vai trò quản trị viên, tôi cần đối soát tiền để hoàn thành mục tiêu “Cổng thanh toán thật”.

Yêu cầu kỹ thuật
So sánh giao dịch với báo cáo nhà cung cấp.

Tiêu chí nghiệm thu
Đánh dấu khoản thiếu, không tự ghi đè số tiền.

Ca cần kiểm tra thêm
Sai lệch một đơn vị tiền.

## B61314 · Hoàn tiền

Với vai trò quản trị viên, tôi cần hoàn tiền để hoàn thành mục tiêu “Cổng thanh toán thật”.

Yêu cầu kỹ thuật
Yêu cầu quyền duyệt và ghi lý do.

Tiêu chí nghiệm thu
Cập nhật quyền đúng kỳ và lưu mã đối soát.

Ca cần kiểm tra thêm
Thử hoàn cùng giao dịch hai lần.
