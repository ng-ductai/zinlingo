# Đối chiếu các phiên bản · B61001

V6.1 · qa · tests/integration · GET /ready · Không đổi

Phụ thuộc —

## B61002 · Đối chiếu V1 và V2

Với vai trò chủ sản phẩm, tôi cần đối chiếu v1 và v2 để hoàn thành mục tiêu “Đối chiếu các phiên bản”.

Yêu cầu kỹ thuật
So sánh đăng nhập và thẻ ôn của e99ec8c với 5494047.

Tiêu chí nghiệm thu
Ghi rõ nguồn SQLite nào chưa chuyển, không giả định đã nhập.

Ca cần kiểm tra thêm
Tạo hồ sơ trùng tên trên hai DB.

## B61004 · Rà soát V3 và V4

Với vai trò chủ sản phẩm, tôi cần rà soát v3 và v4 để hoàn thành mục tiêu “Đối chiếu các phiên bản”.

Yêu cầu kỹ thuật
Kiểm tra chart f5867af và quyền học e30ed43.

Tiêu chí nghiệm thu
Hai profile render được, chế độ off từ chối đơn.

Ca cần kiểm tra thêm
Duyệt đơn bằng tài khoản học viên.

## B61006 · Tái tạo môi trường V5

Với vai trò chủ sản phẩm, tôi cần tái tạo môi trường v5 để hoàn thành mục tiêu “Đối chiếu các phiên bản”.

Yêu cầu kỹ thuật
Dựng lại đồ thị từ e7568cb trong worktree riêng.

Tiêu chí nghiệm thu
Tra được BillingService, không có .env trong index.

Ca cần kiểm tra thêm
Xóa cache rồi lập lại chỉ mục.

## B61008 · Xác nhận V5.1 và V6

Với vai trò chủ sản phẩm, tôi cần xác nhận v5.1 và v6 để hoàn thành mục tiêu “Đối chiếu các phiên bản”.

Yêu cầu kỹ thuật
So backlog 232ce6e với luồng học ead54c8.

Tiêu chí nghiệm thu
Giữ đủ 79 ID cũ trong bảng đối chiếu và 18 bài mẫu.

Ca cần kiểm tra thêm
Mở lại một lượt học dở V6.
