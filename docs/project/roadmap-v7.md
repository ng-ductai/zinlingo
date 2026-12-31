# Zinlingo Campus ERP · v6.18 đến v7.0

Đây là kế hoạch, chưa phải bản phát hành. [Thiết kế dữ liệu và triển khai](../../specs/005-campus/README.md) · [Đối chiếu lịch sử v6.11](roadmap-legacy-v611.md). Giữ các mục phát âm, billing sandbox và lịch nhắc trong backlog riêng, không dùng lịch cũ làm cam kết cho Campus.

| Phiên bản | Phạm vi | Epic | Phụ thuộc chính |
|---|---|---|---|
| [v6.18.0](https://ngductai.atlassian.net/projects/LINGO/versions/10009/tab/release-report-all-issues) | Studio và Media | [LINGO-439](https://ngductai.atlassian.net/browse/LINGO-439) | v6.17 |
| [v6.19.0](https://ngductai.atlassian.net/projects/LINGO/versions/10010/tab/release-report-all-issues) | Cách ly trung tâm | [LINGO-440](https://ngductai.atlassian.net/browse/LINGO-440) | Membership |
| [v6.20.0](https://ngductai.atlassian.net/projects/LINGO/versions/10011/tab/release-report-all-issues) | Pháp nhân và chi nhánh | [LINGO-441](https://ngductai.atlassian.net/browse/LINGO-441) | 6.19 |
| [v6.21.0](https://ngductai.atlassian.net/projects/LINGO/versions/10012/tab/release-report-all-issues) | CRM tuyển sinh | [LINGO-442](https://ngductai.atlassian.net/browse/LINGO-442) | 6.20 |
| [v6.22.0](https://ngductai.atlassian.net/projects/LINGO/versions/10013/tab/release-report-all-issues) | Hồ sơ học viên và giáo viên | [LINGO-443](https://ngductai.atlassian.net/browse/LINGO-443) | 6.20–21 |
| [v6.23.0](https://ngductai.atlassian.net/projects/LINGO/versions/10014/tab/release-report-all-issues) | Khóa học và lớp | [LINGO-444](https://ngductai.atlassian.net/browse/LINGO-444) | 6.22 |
| [v6.24.0](https://ngductai.atlassian.net/projects/LINGO/versions/10015/tab/release-report-all-issues) | Thời khóa biểu | [LINGO-445](https://ngductai.atlassian.net/browse/LINGO-445) | 6.23 |
| [v6.25.0](https://ngductai.atlassian.net/projects/LINGO/versions/10016/tab/release-report-all-issues) | Điểm danh và học bù | [LINGO-462](https://ngductai.atlassian.net/browse/LINGO-462) | 6.24 |
| [v6.26.0](https://ngductai.atlassian.net/projects/LINGO/versions/10017/tab/release-report-all-issues) | Học phí và công nợ | [LINGO-461](https://ngductai.atlassian.net/browse/LINGO-461) | 6.20, 6.23 |
| [v6.27.0](https://ngductai.atlassian.net/projects/LINGO/versions/10018/tab/release-report-all-issues) | Thu chi và đối soát | [LINGO-473](https://ngductai.atlassian.net/browse/LINGO-473) | 6.26 |
| [v6.28.0](https://ngductai.atlassian.net/projects/LINGO/versions/10019/tab/release-report-all-issues) | Thuế và hóa đơn điện tử | [LINGO-475](https://ngductai.atlassian.net/browse/LINGO-475) | 6.20, 6.26–27 |
| [v6.29.0](https://ngductai.atlassian.net/projects/LINGO/versions/10020/tab/release-report-all-issues) | Kế toán đa pháp nhân | [LINGO-474](https://ngductai.atlassian.net/browse/LINGO-474) | 6.26–28 |
| [v6.30.0](https://ngductai.atlassian.net/projects/LINGO/versions/10021/tab/release-report-all-issues) | Thi và đánh giá | [LINGO-488](https://ngductai.atlassian.net/browse/LINGO-488) | 6.23 |
| [v6.31.0](https://ngductai.atlassian.net/projects/LINGO/versions/10022/tab/release-report-all-issues) | Cổng phụ huynh | [LINGO-489](https://ngductai.atlassian.net/browse/LINGO-489) | 6.25–26, 6.30 |
| [v6.32.0](https://ngductai.atlassian.net/projects/LINGO/versions/10023/tab/release-report-all-issues) | Báo cáo vận hành | [LINGO-490](https://ngductai.atlassian.net/browse/LINGO-490) | 6.21–31 |
| [v7.0.0](https://ngductai.atlassian.net/projects/LINGO/versions/10024/tab/release-report-all-issues) | Campus ERP MVP | [LINGO-500](https://ngductai.atlassian.net/browse/LINGO-500) | Tất cả các mốc trên |

## Tiêu chí nghiệm thu

v6.18 giữ quan hệ cha cũ của ba Story, nhóm theo Fix Version. Không nhập lại backlog.csv lịch sử. Các mốc tiếp theo dùng Epic riêng. Chỉ đóng khi có bằng chứng kiểm thử, đối chiếu dữ liệu và kiểm tra quyền. Không bật thu tiền trước khi các kiểm soát thuế và kế toán được nghiệm thu.

### v6.18.0 · Studio và Media

- [LINGO-54](https://ngductai.atlassian.net/browse/LINGO-54) — Bảo vệ bản công khai. Hai lần xuất bản cùng version chỉ một lần thành công.
- [LINGO-59](https://ngductai.atlassian.net/browse/LINGO-59) — Khôi phục bản trước. Tạo nháp mới, giữ lịch sử và từ chối ghi đè từ tab cũ.
- [LINGO-62](https://ngductai.atlassian.net/browse/LINGO-62) — Đi từ tập vào bài. Khách đăng nhập rồi quay lại đúng bài, học viên tiếp tục lượt dở.

### v6.19.0 · Cách ly trung tâm

- [LINGO-446](https://ngductai.atlassian.net/browse/LINGO-446) — Xác định tenant từ phiên và Membership, từ chối tenant giả hoặc đã khóa.
- [LINGO-447](https://ngductai.atlassian.net/browse/LINGO-447) — Áp dụng RLS và khóa ngoại theo tenant, thử đọc ghi chéo bằng role ứng dụng.
- [LINGO-449](https://ngductai.atlassian.net/browse/LINGO-449) — Tách cache, file và hàng đợi theo tenant, phát lại job sai phạm vi phải bị chặn.

### v6.20.0 · Pháp nhân và chi nhánh

- [LINGO-448](https://ngductai.atlassian.net/browse/LINGO-448) — Đăng ký pháp nhân theo nước, mã đăng ký và đồng tiền sổ cái, chặn trùng trong tenant.
- [LINGO-450](https://ngductai.atlassian.net/browse/LINGO-450) — Gán chi nhánh cho pháp nhân, cấu hình múi giờ IANA và ngôn ngữ, giữ lịch sử khi đổi.
- [LINGO-451](https://ngductai.atlassian.net/browse/LINGO-451) — Giới hạn quyền theo vai trò và cơ sở, thu hồi quyền có hiệu lực ở lần gọi kế tiếp.

### v6.21.0 · CRM tuyển sinh

- [LINGO-452](https://ngductai.atlassian.net/browse/LINGO-452) — Nhận lead theo nguồn và sự đồng ý, gửi lại cùng mã không tạo trùng.
- [LINGO-455](https://ngductai.atlassian.net/browse/LINGO-455) — Giao tư vấn và đặt lịch kiểm tra, chặn xem lead ngoài phạm vi.
- [LINGO-459](https://ngductai.atlassian.net/browse/LINGO-459) — Chuyển lead thành học viên đúng một lần và giữ nguồn tuyển sinh.

### v6.22.0 · Hồ sơ học viên và giáo viên

- [LINGO-453](https://ngductai.atlassian.net/browse/LINGO-453) — Liên kết User với hồ sơ học viên theo tenant, bảo lưu có thời hạn và lịch sử.
- [LINGO-456](https://ngductai.atlassian.net/browse/LINGO-456) — Gán giáo viên và trợ giảng tại nhiều cơ sở, từ chối phân công ngoài hợp đồng.
- [LINGO-458](https://ngductai.atlassian.net/browse/LINGO-458) — Chuyển lớp có phê duyệt, bảo toàn bài đã học và không chiếm hai chỗ.

### v6.23.0 · Khóa học và lớp

- [LINGO-454](https://ngductai.atlassian.net/browse/LINGO-454) — Gắn Course với phiên bản giáo trình, thay bản mới không đổi kết quả cũ.
- [LINGO-457](https://ngductai.atlassian.net/browse/LINGO-457) — Mở Classroom theo cơ sở và sức chứa, hai người tranh ghế cuối chỉ một người được nhận.
- [LINGO-460](https://ngductai.atlassian.net/browse/LINGO-460) — Cấp quyền học qua Seat theo kỳ, hết hạn vẫn xem được lịch sử cá nhân.

### v6.24.0 · Thời khóa biểu

- [LINGO-463](https://ngductai.atlassian.net/browse/LINGO-463) — Quản lý phòng và lịch giáo viên, chặn đặt trùng kể cả hai yêu cầu đồng thời.
- [LINGO-466](https://ngductai.atlassian.net/browse/LINGO-466) — Sinh lịch định kỳ theo giờ địa phương, xử lý giờ DST thiếu hoặc lặp có xác nhận.
- [LINGO-469](https://ngductai.atlassian.net/browse/LINGO-469) — Dời hoặc hủy một buổi, giữ lịch các buổi khác và chỉ gửi một thông báo.

### v6.25.0 · Điểm danh và học bù

- [LINGO-465](https://ngductai.atlassian.net/browse/LINGO-465) — Ghi có mặt, vắng và đi muộn, mỗi học viên chỉ có một kết quả mỗi buổi.
- [LINGO-468](https://ngductai.atlassian.net/browse/LINGO-468) — Duyệt nghỉ và cấp suất học bù một lần, chặn sử dụng lại hoặc quá hạn.
- [LINGO-471](https://ngductai.atlassian.net/browse/LINGO-471) — Sửa điểm danh có lý do và lịch sử trước sau, khóa kỳ đã chốt.

### v6.26.0 · Học phí và công nợ

- [LINGO-464](https://ngductai.atlassian.net/browse/LINGO-464) — Chốt giá khóa, học bổng và lịch trả góp, tổng các đợt đúng bằng nghĩa vụ sau giảm.
- [LINGO-467](https://ngductai.atlassian.net/browse/LINGO-467) — Nhận tiền mặt hoặc webhook đã xác minh, sự kiện lặp không cộng tiền hai lần.
- [LINGO-470](https://ngductai.atlassian.net/browse/LINGO-470) — Phân bổ khoản thu theo hạn nợ, tách tiền thừa và đối chiếu tuổi nợ theo nguyên tệ.
- [LINGO-472](https://ngductai.atlassian.net/browse/LINGO-472) — Lưu tỷ giá có nguồn và ngày, thử VND USD KWD, chặn thiếu tỷ giá và kiểm tra sai số làm tròn.

### v6.27.0 · Thu chi và đối soát

- [LINGO-476](https://ngductai.atlassian.net/browse/LINGO-476) — Lập phiếu thu chi theo quỹ và ca, người lập không được tự duyệt.
- [LINGO-479](https://ngductai.atlassian.net/browse/LINGO-479) — Hoàn một phần hoặc chuyển số dư có tham chiếu gốc, hai yêu cầu không vượt tiền khả dụng.
- [LINGO-482](https://ngductai.atlassian.net/browse/LINGO-482) — Nhập sao kê có khóa chống trùng, tách phí và giao dịch lệch để xử lý thủ công.

### v6.28.0 · Thuế và hóa đơn điện tử

- [LINGO-478](https://ngductai.atlassian.net/browse/LINGO-478) — Phiên bản quy tắc theo nước, pháp nhân và loại hàng, phân biệt không chịu thuế với 0% và chặn kỳ chồng lấn.
- [LINGO-481](https://ngductai.atlassian.net/browse/LINGO-481) — Chụp dữ liệu người bán và từng dòng thuế, thử giá gồm hoặc chưa gồm thuế và sai số tổng.
- [LINGO-483](https://ngductai.atlassian.net/browse/LINGO-483) — Tạo adapter MISA và Viettel ở sandbox, timeout phải tra cứu trước khi gửi lại, không cấp trùng.
- [LINGO-484](https://ngductai.atlassian.net/browse/LINGO-484) — Điều chỉnh hoặc thay thế có liên kết bản gốc, lưu chứng từ và kiểm tra quyền tải theo pháp nhân.
- [LINGO-486](https://ngductai.atlassian.net/browse/LINGO-486) — Duyệt bộ quy tắc từng nước với kế toán, thiếu cấu hình hoặc phê duyệt phải chặn phát hành thật.

### v6.29.0 · Kế toán đa pháp nhân

- [LINGO-477](https://ngductai.atlassian.net/browse/LINGO-477) — Tạo hệ thống tài khoản và kỳ theo pháp nhân, chặn ghi vào kỳ khóa.
- [LINGO-480](https://ngductai.atlassian.net/browse/LINGO-480) — Ghi sổ kép cân Nợ Có bằng tiền chức năng, chặn bút toán thiếu dòng hoặc trùng nguồn.
- [LINGO-485](https://ngductai.atlassian.net/browse/LINGO-485) — Hạch toán chênh lệch tỷ giá và đảo bút toán, giữ nguyên số liệu gốc.
- [LINGO-487](https://ngductai.atlassian.net/browse/LINGO-487) — Đối chiếu sổ chi tiết với sổ cái và bảng cân đối phát sinh, không gộp khác tiền khi chưa quy đổi.

### v6.30.0 · Thi và đánh giá

- [LINGO-491](https://ngductai.atlassian.net/browse/LINGO-491) — Tổ chức kiểm tra đầu vào và xếp lớp theo thang điểm có phiên bản, thử điểm biên.
- [LINGO-492](https://ngductai.atlassian.net/browse/LINGO-492) — Chấm bài và công bố theo quyền, phúc khảo lưu cả điểm cũ lẫn mới.
- [LINGO-494](https://ngductai.atlassian.net/browse/LINGO-494) — Xuất bảng kết quả theo lớp, không lộ bài của lớp khác.

### v6.31.0 · Cổng phụ huynh

- [LINGO-493](https://ngductai.atlassian.net/browse/LINGO-493) — Xác minh quan hệ với từng học viên, thu hồi liên kết ngắt quyền ngay.
- [LINGO-496](https://ngductai.atlassian.net/browse/LINGO-496) — Hiển thị lịch, điểm danh và kết quả đã công bố, không lộ ghi chú nội bộ.
- [LINGO-498](https://ngductai.atlassian.net/browse/LINGO-498) — Xem công nợ theo quyền thanh toán và nhận nhắc hạn theo múi giờ, tôn trọng hủy nhận.

### v6.32.0 · Báo cáo vận hành

- [LINGO-495](https://ngductai.atlassian.net/browse/LINGO-495) — Thống kê chuyển đổi tuyển sinh và sĩ số theo cơ sở, đối chiếu với dữ liệu gốc.
- [LINGO-497](https://ngductai.atlassian.net/browse/LINGO-497) — Báo cáo thu tiền, doanh thu và nợ riêng biệt, hiển thị đồng tiền và ngày quy đổi.
- [LINGO-499](https://ngductai.atlassian.net/browse/LINGO-499) — Xuất báo cáo có phân quyền và hạn tải, kiểm tra lại quyền sau khi job hoàn tất.

### v7.0.0 · Campus ERP MVP

- [LINGO-501](https://ngductai.atlassian.net/browse/LINGO-501) — Chạy xuyên suốt tuyển sinh đến khóa sổ với hai tenant, nhiều pháp nhân và chi nhánh, kiểm tra cách ly.
- [LINGO-502](https://ngductai.atlassian.net/browse/LINGO-502) — Diễn tập sao lưu, khôi phục và rollback theo tenant, đo thời gian và đối chiếu số dư.
- [LINGO-503](https://ngductai.atlassian.net/browse/LINGO-503) — Nghiệm thu tải, quyền riêng tư và cấu hình quốc gia, chặn mở bán khi thiếu ký duyệt hoặc bằng chứng nhà cung cấp.
