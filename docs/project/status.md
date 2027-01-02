# Zinlingo v6.23.0

LINGO-454, 457, 460 · Sau migration terms, quản lý cơ sở mở Đào tạo trong danh sách thành viên. GET/POST /api/v1/campus/:org/:branch/terms. Chọn khóa đã có nội dung, giờ máy đổi thành UTC. Mỗi kỳ dùng một lớp mới và chụp tiêu đề, phiên bản, chương cùng mã bài. Nội dung luyện tập công khai theo mã bài hiện hành. Lượt học cũ giữ kết quả riêng.

Ghi danh trước ngày mở được phép. Bảo lưu giữ chỗ. Khi hết chỗ, ghi danh mới vào hàng chờ. Quản lý xác nhận người đầu hàng khi có chỗ, không tự động nhận. API lớp cũ và chuyển lớp trả 409 nếu hết chỗ hoặc vượt hàng. Quyền lớp và nộp bài từ ngày mở đến trước ngày kết thúc. Khóa tự học và lịch sử cá nhân độc lập. Lớp cũ giữ thời hạn và sĩ số không giới hạn.

## Zinlingo v6.22.0

LINGO-453, 456, 458 · Quản lý chi nhánh mở Hồ sơ học viên và phân công giảng dạy trong danh sách thành viên. Migration people sau admissions. GET/POST /api/v1/campus/:org/:branch/people. Mỗi tổ chức liên kết một hồ sơ cho mỗi tài khoản học viên. Bảo lưu từng lớp, hết hạn tự hiển thị lại. Quản lý duyệt chuyển lớp cùng cơ sở kèm lý do, giữ lịch sử nộp bài. Hợp đồng giáo viên và trợ giảng dùng tài khoản TEACHER theo từng cơ sở. Phân công tính theo ngày, gồm hai ngày biên, không tự cấp quyền giáo viên chính.

## Zinlingo v6.21.0

LINGO-452, 455, 459 · Quản lý chi nhánh mở Tuyển sinh trong danh sách thành viên. API GET/POST /api/v1/campus/:org/:branch/leads. Ghi nhận đồng ý tại lúc nhập, chống trùng theo cơ sở, nguồn và mã. Giao lịch cho giáo viên hoặc quản lý tại cơ sở. Giờ nhập theo máy, lưu UTC. Chuyển đổi tạo CampusStudent liên kết nguồn, chưa tạo tài khoản đăng nhập hay ghi danh lớp. Chạy migration admissions sau v6.20.

## Zinlingo v6.20.0

LINGO-441 · API pháp nhân và lịch sử gán cơ sở. Chưa bật nghiệp vụ tài chính.

## Zinlingo v6.19.0

LINGO-440 · Campus dùng BranchRole làm quyền thành viên tại chi nhánh. GET /api/v1/campus/:org/:branch/scope. RLS chỉ áp dụng tài nguyên Campus mới. Dùng role không BYPASSRLS. Khóa cache, file và job là hợp đồng cho adapter tương lai.

## Zinlingo v6.18.0

LINGO-54, 59, 62 · Khôi phục edition thành nháp theo version, chặn ghi đè, liên kết ?lesson= từ Media. Chờ duyệt.

## Zinlingo v6.17.0

[Campus ERP v6.18–7.0 · roadmap, thiết kế và 68 ticket Jira](roadmap-v7.md) — kế hoạch riêng cho trung tâm, chưa phát hành.

LINGO-61, LINGO-63 · Media xuất TXT và WebVTT theo lựa chọn hiện bản dịch. Studio xuất song ngữ. Mốc kết thúc lấy từ câu kế tiếp, câu cuối cộng 4 giây. Đang chờ duyệt.

## Zinlingo v6.16.0

LINGO-434–438 · [Staging và Developer Portal](../runbooks/staging.md). Giữ LINGO-412 mở đến khi nghiệm thu email và Google thật.

Sprint 6 · LINGO-416, LINGO-417, LINGO-418 · [Quản lý tổ chức và chi nhánh](branch-profiles.md). Chạy migration 20261231003000_branch_profiles trước khi cập nhật API. Dữ liệu cũ mặc định dùng Asia/Ho_Chi_Minh. Xem Jira để kiểm tra trạng thái staging riêng tại LINGO-412.
