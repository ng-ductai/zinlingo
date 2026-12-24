# Quyền riêng tư và truy cập · B61343

V11 · backend · apps/api/src/modules · DELETE /account · Consent, AuditLog

Phụ thuộc B61046

## B61344 · Xóa dữ liệu cá nhân

Với vai trò quản trị viên, tôi cần xóa dữ liệu cá nhân để hoàn thành mục tiêu “Quyền riêng tư và truy cập”.

Yêu cầu kỹ thuật
Xác minh lại chủ tài khoản trước khi xóa.

Tiêu chí nghiệm thu
Thu hồi phiên và xử lý tệp cá nhân.

Ca cần kiểm tra thêm
Tài khoản còn đơn đang đối soát.

## B61346 · Xuất dữ liệu cá nhân

Với vai trò quản trị viên, tôi cần xuất dữ liệu cá nhân để hoàn thành mục tiêu “Quyền riêng tư và truy cập”.

Yêu cầu kỹ thuật
Tạo bản sao có thời hạn theo chủ sở hữu.

Tiêu chí nghiệm thu
Không chứa bản ghi của người khác.

Ca cần kiểm tra thêm
Liên kết đã hết hạn.

## B61348 · Phân quyền biên tập

Với vai trò quản trị viên, tôi cần phân quyền biên tập để hoàn thành mục tiêu “Quyền riêng tư và truy cập”.

Yêu cầu kỹ thuật
Tách người viết, duyệt và phát hành.

Tiêu chí nghiệm thu
Từ chối tự duyệt nếu bật quy tắc hai người.

Ca cần kiểm tra thêm
Gọi trực tiếp API bằng vai trò sai.

## B61350 · Kiểm tra nhật ký

Với vai trò quản trị viên, tôi cần kiểm tra nhật ký để hoàn thành mục tiêu “Quyền riêng tư và truy cập”.

Yêu cầu kỹ thuật
Lọc dữ liệu nhận dạng và thông tin xác thực.

Tiêu chí nghiệm thu
Không có token trong log thử nghiệm.

Ca cần kiểm tra thêm
Lỗi xác thực chứa chuỗi giả lập nhạy cảm.
