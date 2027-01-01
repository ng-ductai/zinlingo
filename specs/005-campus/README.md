# Zinlingo Campus · thiết kế dữ liệu v6.18–7.0

[Roadmap và ticket](../../docs/project/roadmap-v7.md) · [Mô hình tài chính PostgreSQL](model.sql) · [Kiểm thử](verify.sql)

Đây là bản thiết kế. Không áp dụng model.sql vào cụm đang chạy. Chạy `sh specs/005-campus/check.sh` từ gốc repo với bộ công cụ PostgreSQL và tài khoản thường. Script dùng socket trong thư mục tạm riêng, rollback và xóa cụm thử.

## Phạm vi và quan hệ

Organization là tenant. User là danh tính dùng chung, Membership và BranchRole quyết định phạm vi. Branch là cơ sở hoạt động. Một Organization sở hữu nhiều LegalEntity, mỗi pháp nhân có nhiều Branch. Mỗi cơ sở thuộc một pháp nhân tại một thời điểm. Khi chuyển chủ quản, đóng hiệu lực liên kết cũ và tạo liên kết mới, giữ tham chiếu cũ trên chứng từ. Bản SQL chỉ mô phỏng liên kết hiện hành.

Mọi bảng nghiệp vụ có organizationId. Dùng khóa ngoại ghép với organizationId và legalEntityId cho dữ liệu tài chính. Các id text trong model.sql là tham chiếu dự kiến tới Prisma. Cần thêm FK tới Organization, Branch và hồ sơ trước migration. Không suy ra pháp nhân từ ngôn ngữ giao diện hay IP.

| Miền | Bảng và quan hệ dự kiến ngoài model.sql | Ràng buộc cần triển khai |
|---|---|---|
| Phát hành | Content → Edition → lượt học | Phiên bản bất biến, chỉ một edition active cho mỗi mã, kiểm tra version khi lưu |
| Chính sách quốc gia | CountryProfile(country, revision, effectiveFrom, effectiveTo, locale, calendar, retention), EntityRegistration(entity, jurisdiction, number), BranchAssignment(branch, entity, period) | Không chồng kỳ, hồ sơ được duyệt mới được phát hành |
| Tuyển sinh | Lead(source, externalId, consentAt) → Consultation → Student(userId tùy chọn), Staff(userId), Assignment(staff, branch, period) | Unique tenant/source/externalId và tenant/lead khi chuyển đổi |
| Đào tạo | Course → CourseRevision → Classroom → Seat, SeatHistory, Room, SessionSlot(room, teacher, startsAt, endsAt, zone) | Khóa lớp khi cấp ghế, exclusion theo phòng và giáo viên với khoảng [đầu,cuối) |
| Chuyên cần | Attendance(slot, seat, state), Leave, MakeupCredit(attendance, expiry, usedAt) | Unique slot/seat và attendance cho tín dụng, trừ suất nguyên tử |
| Thu phí | FeePlan → Installment → charge, receipt → allocation, Refund → receipt, BankLine → Match | Unique provider/event theo pháp nhân, tổng phân bổ và hoàn không vượt khoản thu |
| Hóa đơn | InvoiceProfile → IssueRequest → ProviderEvent, Document → InvoiceLine, Artifact(objectKey, checksum) | Unique provider/account/request, hồ sơ người bán và thuế bất biến khi phát hành |
| Sổ cái | LedgerAccount, Period, Journal → JournalLine, FxQuote, Reversal | Kỳ không chồng, tài khoản cùng sổ, mỗi sự kiện ghi sổ một lần |
| Khảo thí | Exam → RubricVersion → Attempt → Result → Appeal | Lưu phiên bản chấm và lịch sử điều chỉnh |
| Gia đình | GuardianLink(user, student, scope, expiresAt, revokedAt) | Quyền học tập tách khỏi thanh toán, kiểm lại khi tải tệp |
| Báo cáo | ReportRun(scope, asOf, currency, quoteSet, expiresAt), AuditEvent, Outbox | Không xuất liên tenant, kiểm lại quyền tải, consumer chống xử lý trùng |

## Kiến trúc đa thị trường

- NestJS modular monolith. Tách Admissions, Academics, Treasury, Tax, Ledger và Reporting. Giao tiếp qua hợp đồng phiên bản và transactional outbox. Tách Purchase, Subscription và PaymentEvent của SaaS khỏi Campus. Không cho phép bù trừ giữa hai sổ.
- Xác thực Membership phía máy chủ trong từng request và job. Dùng SET LOCAL trong transaction với connection pool, role không sở hữu bảng và không BYPASSRLS. RLS mẫu chỉ lọc tenant. Cần kiểm tra thêm legalEntity, branch, lớp, quan hệ phụ huynh và quyền nghiệp vụ tại API. Không cho client đặt biến phiên SQL.
- Quốc gia dùng ISO 3166-1 alpha-2, tiền dùng ISO 4217 và số chữ số phần lẻ có phiên bản, locale BCP 47, múi giờ IANA. Lưu thời điểm UTC, ngày nghiệp vụ tại địa phương và múi giờ khi tạo. Cấu hình giao diện kế thừa nền tảng → tenant → pháp nhân → chi nhánh → người dùng. Chính sách tài chính khóa tại pháp nhân và vùng thuế.
- Lưu nguyên tệ, tiền chức năng và tiền trình bày riêng. API gửi minor dạng chuỗi, tính bằng decimal. Tỷ giá là số đơn vị tiền chức năng cho một đơn vị nguyên tệ. Quy đổi minor bằng amount × rate × 10^(digits đích − digits nguồn), làm tròn theo chính sách đã lưu. Ví dụ thử 100 cent USD × 25.000 VND/USD cho 25.000 VND. Không mặc định tỷ giá 1 khi thiếu dữ liệu. Ghi nguồn, ngày, phiên bản, số làm tròn và chênh lệch khi thanh toán. Bản mẫu giới hạn phân bổ cùng tiền. Khác tiền phải có giao dịch chuyển đổi riêng.
- Báo cáo hợp nhất giữ nguyên sổ từng pháp nhân, chọn ngày và bộ tỷ giá, loại trừ giao dịch nội bộ trước khi tổng hợp. Thiếu tỷ giá thì báo phần chưa thể tổng hợp. Tách số đã thu, doanh thu ghi nhận và dư nợ.

## Chu trình tài chính và kiểm soát

1. Chốt giá tại server theo hợp đồng. Phát sinh nghĩa vụ từng kỳ. Xác minh chữ ký webhook và số tiền, khóa receipt và charge theo thứ tự cố định trước phân bổ. Tiền thừa nằm riêng. Khóa idempotency cùng payload trả kết quả cũ, khác payload trả 409.
2. Người lập và duyệt thu chi, hoàn tiền, thay đổi tỷ giá và mở lại kỳ phải khác nhau. Đối soát số dư đầu + thu − chi với sao kê cuối ca. Tách phí, giao dịch lệch và hoàn một phần.
3. TaxPolicy chọn theo pháp nhân, khu vực, thời điểm, loại dịch vụ và đối tượng. Tách học phí, tài liệu, thi, dịch vụ phụ, học trực tuyến và phần mềm. Không chịu thuế khác thuế suất 0%. Giá chưa thuế tính thuế trên giá ròng, giá gồm thuế tách theo quy tắc đã duyệt. Chốt snapshot từng dòng, cách phân bổ chiết khấu và sai số. Thiếu hoặc trùng quy tắc thì dừng.
4. InvoiceProvider có issue, lookup, adjust, replace, download. Thử MISA và Viettel trước, sau đó VNPT và FPT. Trạng thái draft → approved → submitting → issued hoặc rejected. Timeout chuyển unknown và tra cứu theo khóa yêu cầu trước khi thử lại. Phiếu thu và hóa đơn có vòng đời riêng. Lưu chứng từ gốc, phản hồi, mã tham chiếu và lịch sử sửa bằng chứng từ liên kết. Khóa nhà cung cấp chỉ lưu dưới dạng tham chiếu secret.
5. Ghi sổ theo sự kiện đã duyệt trong kỳ mở. Mẫu dùng số dương cho Nợ, âm cho Có, tổng tiền chức năng bằng 0 cho mỗi chứng từ. Sổ thực tế cần journal header và khóa kỳ khi post, bút toán đảo riêng, phân bổ doanh thu theo chính sách kế toán, đối chiếu sổ phụ và lập bảng cân đối phát sinh, kết quả kinh doanh, dòng tiền.
6. Mỗi nước cần người phụ trách phê duyệt thời điểm lập hóa đơn, biểu mẫu, thuế, chữ ký, lưu trữ, quyền riêng tư và điều kiện truyền dữ liệu trước khi bật. Mặc định tắt giao dịch thật. Thiết kế không xác nhận tuân thủ tại bất kỳ nước nào.

## Lộ trình chuyển đổi

Thêm bảng song song và cờ theo tenant. Đối chiếu từng Branch với chủ thể vận hành, không tự suy đoán mã thuế hay đồng tiền. Backfill theo lô có checkpoint, kiểm tra liên kết mồ côi, số dư theo tiền, số dòng, quyền và kết quả shadow read. Thử hai tenant và hai múi giờ trước khi bật từng cơ sở. Nếu sai lệch, dừng ghi, giữ sự kiện chờ, quay lại luồng cũ và đối soát trước khi phát lại. Không xóa chứng từ đã phát hành.

SQL mẫu kiểm tra ranh giới tenant, FK pháp nhân, chống trùng và cân sổ. Chưa cài kiểm soát kỳ hiệu lực, quyền cấp cơ sở, định khoản, chuyển đổi FX, tính thuế, hạn mức hoàn hay kết nối nhà cung cấp. Các điều kiện này nằm trong backlog.

## API thử nghiệm v6.19–6.20

Tiền tố /api/v1/campus/{org}. Máy chủ dùng User từ JWT và kiểm tra BranchRole đang hiệu lực với đúng cặp tổ chức và cơ sở. Membership của Settings chưa cấp quyền Campus. Role ứng dụng phải là NOSUPERUSER NOBYPASSRLS. Không cấp tài khoản SQL cho client. Chưa có adapter lưu file, cache hay consumer Campus chạy thực tế.

- GET /{branch}/scope trả phạm vi hiện tại. Cơ sở hoặc Campus bị treo trả 403.
- GET và POST /entities dành cho quản trị nền tảng. Ví dụ dữ liệu thử `{"name":"Demo","country":"VN","registration":"TEST-1","currency":"VND"}`. Hiện kiểm tra định dạng mã, chưa xác minh đăng ký thực hay chính sách quốc gia.
- POST /{branch}/assignments chỉ quản trị nền tảng. Truyền entityId, version hiện tại của Branch, timezone IANA và locale. Ghi phiên bản mới và tăng version trong cùng giao dịch. Bản cũ trả 409.
- GET /{branch}/assignments dành cho quản trị nền tảng hoặc quản lý đúng chi nhánh, trả tối đa 50 lần gán mới nhất.

Trước rollout cần kiểm tra role thật, backfill và giao diện quản trị. Không xóa dữ liệu khi rollback. Bản thử live-scope.sql dùng hai migration thật với bảng nền tối giản.
