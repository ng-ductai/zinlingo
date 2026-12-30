# V6.8 · Phân quyền chi nhánh (LINGO-408)

Trong trang quản trị, mở Phân quyền chi nhánh. Admin tạo tổ chức mới hoặc chọn tổ chức đã có, tạo chi nhánh, mở tên chi nhánh rồi nhập đúng tên đăng nhập của tài khoản đã đăng ký. Chọn vai trò và Áp dụng. Để gỡ, chọn Thu hồi quyền và xác nhận.

| Vai trò | Danh sách được xem | Được cấp, đổi hoặc thu hồi |
| --- | --- | --- |
| Admin hệ thống | Tất cả chi nhánh | Quản lý, giáo viên, học viên |
| Quản lý | Thành viên chi nhánh mình quản lý | Giáo viên, học viên tại đó |
| Giáo viên | Bản thân và học viên cùng chi nhánh | Không |
| Học viên | Bản thân | Không |

Một tài khoản có một vai trò tại mỗi chi nhánh. Không thể tự sửa hoặc sửa admin. Quyền này chỉ áp dụng cho danh sách thành viên và quản lý vai trò. Không cấp quyền Studio, thanh toán, dữ liệu tiến độ, Membership hay cấu hình tổ chức. Admin hệ thống vẫn do User.role xác định. Không có cơ chế tạo vai trò tùy ý.

## Triển khai

Áp dụng migration 20261230020000_access trước API, sau đó cập nhật admin. Không cần chuyển dữ liệu cũ. Khi quay lui, phục hồi giao diện rồi API, giữ hai bảng để bảo toàn dữ liệu. Với tổ chức lớn cần phân trang trước khi mở rộng vì API đọc toàn bộ danh sách trong phạm vi.

- GET /api/v1/access trả danh sách theo phiên. Tải lại sau khi đổi quyền. Máy chủ kiểm tra lại từng lần ghi.
- POST /api/v1/access/branches nhận name và một trong hai trường organization (tên mới) hoặc organizationId.
- POST /api/v1/access/roles nhận branchId, version, username và role (BRANCH_MANAGER, TEACHER, STUDENT hoặc null để gỡ). Nếu gặp 409, tải lại và kiểm tra trước khi thử lại.
- Mỗi lần ghi thành công lưu ConfigAudit cùng giao dịch. Admin xem Nhật ký cấu hình, lọc Phân quyền. Đối chiếu actorId, branchId, userId và vai trò cũ/mới.

## Nghiệm thu

Chạy tests/unit/access.test.mjs, tests/integration/studio.mjs trên DB thử nghiệm sạch và tests/e2e/browser.mjs trong CI. Kiểm tra quản lý bị từ chối khi tự sửa, cấp quyền ngang cấp hoặc sửa chi nhánh khác. Sau khi admin thu hồi, phiên hiện tại phải mất quyền ngay ở yêu cầu kế tiếp.
