# Độ tin cậy hệ thống · B61334

V11 · devops · infrastructure · GET /ready · BackupManifest

Phụ thuộc B61010

## B61335 · Phục hồi PostgreSQL

Với vai trò kỹ sư, tôi cần phục hồi postgresql để hoàn thành mục tiêu “Độ tin cậy hệ thống”.

Yêu cầu kỹ thuật
Thử khôi phục bản sao vào môi trường tách biệt.

Tiêu chí nghiệm thu
Đối chiếu số lượt và checksum phiên bản.

Ca cần kiểm tra thêm
Thiếu một bản sao lưu.

## B61337 · Kiểm thử tải

Với vai trò kỹ sư, tôi cần kiểm thử tải để hoàn thành mục tiêu “Độ tin cậy hệ thống”.

Yêu cầu kỹ thuật
Đo p95 đọc danh mục và ghi tiến độ bằng dữ liệu thử.

Tiêu chí nghiệm thu
Lập báo cáo theo tải và tỷ lệ lỗi.

Ca cần kiểm tra thêm
Tăng đột ngột số phiên.

## B61339 · Cảnh báo hàng đợi

Với vai trò kỹ sư, tôi cần cảnh báo hàng đợi để hoàn thành mục tiêu “Độ tin cậy hệ thống”.

Yêu cầu kỹ thuật
Theo dõi độ tuổi job và lỗi liên tiếp.

Tiêu chí nghiệm thu
Cảnh báo có chỉ dẫn xử lý, không chứa PII.

Ca cần kiểm tra thêm
Worker dừng hoạt động.

## B61341 · Rollback Kubernetes

Với vai trò kỹ sư, tôi cần rollback kubernetes để hoàn thành mục tiêu “Độ tin cậy hệ thống”.

Yêu cầu kỹ thuật
Thử rollback chart cùng bản DB tương thích.

Tiêu chí nghiệm thu
Đọc được bài và tiến độ sau khôi phục.

Ca cần kiểm tra thêm
Deployment mới không ready.
