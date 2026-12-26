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

# CMS Zinlingo Studio · B61019

V6.1 · admin · apps/admin/src/features · POST /admin/studio · Content, ContentEvent

Phụ thuộc B61010

## B61020 · Tạo nháp song ngữ

Với vai trò biên tập viên, tôi cần tạo nháp song ngữ để hoàn thành mục tiêu “CMS Zinlingo Studio”.

Yêu cầu kỹ thuật
Gắn mã cố định, cấp độ, hai bộ đáp án và nguồn.

Tiêu chí nghiệm thu
Lưu được bản có một đáp án đúng mỗi nhóm.

Ca cần kiểm tra thêm
Hai lựa chọn giống nhau.

## B61022 · Soạn lời thoại

Với vai trò biên tập viên, tôi cần soạn lời thoại để hoàn thành mục tiêu “CMS Zinlingo Studio”.

Yêu cầu kỹ thuật
Thêm vai, mốc ms và hai ngôn ngữ cho từng dòng.

Tiêu chí nghiệm thu
Mốc đầu bằng 0, các dòng sau tăng dần.

Ca cần kiểm tra thêm
Gửi hai câu cùng mốc.

## B61024 · Duyệt kịch bản

Với vai trò biên tập viên, tôi cần duyệt kịch bản để hoàn thành mục tiêu “CMS Zinlingo Studio”.

Yêu cầu kỹ thuật
Gửi duyệt, trả lại hoặc công bố bằng quyền admin.

Tiêu chí nghiệm thu
Từ chối đăng thẳng bản nháp, lưu người thao tác.

Ca cần kiểm tra thêm
Học viên gọi API phát hành.

## B61026 · Khôi phục bản trước

Với vai trò biên tập viên, tôi cần khôi phục bản trước để hoàn thành mục tiêu “CMS Zinlingo Studio”.

Yêu cầu kỹ thuật
Nạp dữ liệu phiên bản cũ thành bản sửa.

Tiêu chí nghiệm thu
Sau khi duyệt tạo edition mới, bản cũ bất biến.

Ca cần kiểm tra thêm
Sửa trên tab đã lỗi thời.

# Zinlingo Media và học theo tập · B61028

V6.1 · frontend · apps/web/src/features · GET /media · Edition

Phụ thuộc B61019

## B61029 · Hiển thị kịch bản

Với vai trò học viên, tôi cần hiển thị kịch bản để hoàn thành mục tiêu “Zinlingo Media và học theo tập”.

Yêu cầu kỹ thuật
Đọc dữ liệu công bố có cờ Media.

Tiêu chí nghiệm thu
Danh sách chỉ có bản đang hoạt động và không lộ quyền nguồn.

Ca cần kiểm tra thêm
Tắt cờ Media rồi xuất bản lại.

## B61031 · Đọc phụ đề hai ngôn ngữ

Với vai trò học viên, tôi cần đọc phụ đề hai ngôn ngữ để hoàn thành mục tiêu “Zinlingo Media và học theo tập”.

Yêu cầu kỹ thuật
Bật tắt tiếng Việt theo từng phiên.

Tiêu chí nghiệm thu
Ẩn dịch vẫn giữ văn bản tiếng Anh và mốc giờ.

Ca cần kiểm tra thêm
Kiểm tra tập một câu trên màn nhỏ.

## B61033 · Đi từ tập vào bài

Với vai trò học viên, tôi cần đi từ tập vào bài để hoàn thành mục tiêu “Zinlingo Media và học theo tập”.

Yêu cầu kỹ thuật
Chuyển mã tập đến Giáo trình và kiểm tra phiên.

Tiêu chí nghiệm thu
Chọn đúng bài hoặc tiếp tục lượt dở khi có tài khoản.

Ca cần kiểm tra thêm
Khách đăng nhập trước khi học.

## B61035 · Xuất TXT và VTT

Với vai trò học viên, tôi cần xuất txt và vtt để hoàn thành mục tiêu “Zinlingo Media và học theo tập”.

Yêu cầu kỹ thuật
So sánh tên vai, mốc giờ và nội dung hai định dạng.

Tiêu chí nghiệm thu
Tệp UTF-8 đúng thứ tự, dòng cuối có điểm kết thúc.

Ca cần kiểm tra thêm
Kịch bản có dấu tiếng Việt và ký hiệu góc.

# Jira và quy trình phát hành · B61037

V6.1 · devops · infrastructure · CI / Git · Không đổi

Phụ thuộc B61001

## B61038 · Kiểm tra cây Jira

Với vai trò kỹ sư, tôi cần kiểm tra cây jira để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Kiểm tra ID và quan hệ Epic, Story, Subtask.

Tiêu chí nghiệm thu
Không có ID trùng hoặc cha xuất hiện sau con.

Ca cần kiểm tra thêm
Đảo ngược hai dòng liên quan.

## B61040 · Thử nhập Jira

Với vai trò kỹ sư, tôi cần thử nhập jira để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Dùng một lô thử trên project trống.

Tiêu chí nghiệm thu
Các liên kết cha con khớp CSV sau nhập.

Ca cần kiểm tra thêm
Kiểm tra tên Subtask khác chính tả.

## B61042 · Xuất bản GitHub

Với vai trò kỹ sư, tôi cần xuất bản github để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Xác nhận chủ repo và nhánh trước thao tác push.

Tiêu chí nghiệm thu
SHA từ remote trùng bản được duyệt, không ghi đè lịch sử.

Ca cần kiểm tra thêm
Remote có commit độc lập.

## B61044 · Chuẩn bị CI

Với vai trò kỹ sư, tôi cần chuẩn bị ci để hoàn thành mục tiêu “Jira và quy trình phát hành”.

Yêu cầu kỹ thuật
Chạy bộ test nâng cấp và kiểm tra quyền CMS.

Tiêu chí nghiệm thu
Lỗi migration hoặc sai quyền làm CI thất bại.

Ca cần kiểm tra thêm
Tạm dùng fixture trả HTTP 200 cho khách.

# Tài khoản học viên · B61046

V7.0 · backend · apps/api/src/modules · POST /identity/recovery · User, Session, Recovery

Phụ thuộc B61010

## B61047 · Xác thực email

Với vai trò học viên, tôi cần xác thực email để hoàn thành mục tiêu “Tài khoản học viên”.

Yêu cầu kỹ thuật
Gửi liên kết một lần có hạn sử dụng.

Tiêu chí nghiệm thu
Email chỉ được đánh dấu sau xác nhận.

Ca cần kiểm tra thêm
Mở liên kết hết hạn.

## B61049 · Đặt lại mật khẩu

Với vai trò học viên, tôi cần đặt lại mật khẩu để hoàn thành mục tiêu “Tài khoản học viên”.

Yêu cầu kỹ thuật
Phản hồi chung cho yêu cầu khôi phục.

Tiêu chí nghiệm thu
Mật khẩu cũ và các phiên cũ hết hiệu lực.

Ca cần kiểm tra thêm
Gửi cùng mã khôi phục lần hai.

## B61051 · Liên kết Google

Với vai trò học viên, tôi cần liên kết google để hoàn thành mục tiêu “Tài khoản học viên”.

Yêu cầu kỹ thuật
Xác nhận danh tính trước khi ghép tài khoản.

Tiêu chí nghiệm thu
Giữ nguyên lịch sử của tài khoản đã liên kết.

Ca cần kiểm tra thêm
Email đã gắn với chủ khác.

## B61053 · Đồng bộ học thử

Với vai trò học viên, tôi cần đồng bộ học thử để hoàn thành mục tiêu “Tài khoản học viên”.

Yêu cầu kỹ thuật
Xem trước dữ liệu khách và hỏi trước khi nhập.

Tiêu chí nghiệm thu
Nhập hai lần không nhân đôi thẻ hoặc lượt học.

Ca cần kiểm tra thêm
Ngắt mạng khi lưu.

# Trung tâm tám kỹ năng · B61055

V7.0 · frontend · apps/web/src/features · GET /hub · Course, Enrollment

Phụ thuộc B61010

## B61056 · Chọn kỹ năng

Với vai trò học viên, tôi cần chọn kỹ năng để hoàn thành mục tiêu “Trung tâm tám kỹ năng”.

Yêu cầu kỹ thuật
Hiển thị tám thẻ theo trạng thái phát hành.

Tiêu chí nghiệm thu
Thẻ chưa mở có nhãn và không dẫn tới trang lỗi.

Ca cần kiểm tra thêm
Tài khoản chưa có lịch sử.

## B61058 · Tiếp tục gần nhất

Với vai trò học viên, tôi cần tiếp tục gần nhất để hoàn thành mục tiêu “Trung tâm tám kỹ năng”.

Yêu cầu kỹ thuật
Chọn lượt còn dở mới nhất theo thời điểm máy chủ.

Tiêu chí nghiệm thu
Quay lại đúng bài và bước chưa làm.

Ca cần kiểm tra thêm
Đổi thiết bị sau bước một.

## B61060 · Lọc khóa theo mục tiêu

Với vai trò học viên, tôi cần lọc khóa theo mục tiêu để hoàn thành mục tiêu “Trung tâm tám kỹ năng”.

Yêu cầu kỹ thuật
Kết hợp CEFR với học giao tiếp, công việc hoặc thi.

Tiêu chí nghiệm thu
Đổi bộ lọc không ghi đè hồ sơ.

Ca cần kiểm tra thêm
Không có khóa phù hợp.

## B61062 · Gợi ý mục tiêu ngày

Với vai trò học viên, tôi cần gợi ý mục tiêu ngày để hoàn thành mục tiêu “Trung tâm tám kỹ năng”.

Yêu cầu kỹ thuật
Hiện số phút còn lại và hoạt động ngắn.

Tiêu chí nghiệm thu
Đạt mục tiêu không hiển thị phút âm.

Ca cần kiểm tra thêm
Thay đổi mục tiêu giữa ngày.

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

# Thư viện tài nguyên · B61073

V7.0 · backend · apps/api/src/modules · POST /admin/assets · Asset, AssetUse

Phụ thuộc B61019

## B61074 · Tải tệp riêng tư

Với vai trò biên tập viên, tôi cần tải tệp riêng tư để hoàn thành mục tiêu “Thư viện tài nguyên”.

Yêu cầu kỹ thuật
Kiểm tra định dạng, dung lượng và checksum.

Tiêu chí nghiệm thu
Chỉ bản đã kiểm tra được gắn vào bài.

Ca cần kiểm tra thêm
Đổi đuôi tệp không hợp lệ.

## B61076 · Quản lý quyền nội dung

Với vai trò biên tập viên, tôi cần quản lý quyền nội dung để hoàn thành mục tiêu “Thư viện tài nguyên”.

Yêu cầu kỹ thuật
Ghi người cấp phép, kênh và ngày hết hạn.

Tiêu chí nghiệm thu
Từ chối công bố trên kênh ngoài giấy phép.

Ca cần kiểm tra thêm
Quyền hết hạn đúng ngày đăng.

## B61078 · Liên kết tài nguyên

Với vai trò biên tập viên, tôi cần liên kết tài nguyên để hoàn thành mục tiêu “Thư viện tài nguyên”.

Yêu cầu kỹ thuật
Liệt kê bài và video đang tham chiếu tệp.

Tiêu chí nghiệm thu
Không xóa cứng khi còn nơi sử dụng.

Ca cần kiểm tra thêm
Tệp được hai bài cùng dùng.

## B61080 · Cấp URL tạm

Với vai trò biên tập viên, tôi cần cấp url tạm để hoàn thành mục tiêu “Thư viện tài nguyên”.

Yêu cầu kỹ thuật
Đối chiếu quyền xem trước khi ký.

Tiêu chí nghiệm thu
URL hết hạn không mở được, có thể xin URL mới.

Ca cần kiểm tra thêm
Học viên chưa mua khóa.

# Nhập và kiểm duyệt hàng loạt · B61082

V7.0 · admin · apps/admin/src/features · POST /admin/imports · ImportRun, ImportRow

Phụ thuộc B61064

## B61083 · Xem trước CSV

Với vai trò biên tập viên, tôi cần xem trước csv để hoàn thành mục tiêu “Nhập và kiểm duyệt hàng loạt”.

Yêu cầu kỹ thuật
Đọc UTF-8 và ánh xạ tiêu đề cột.

Tiêu chí nghiệm thu
Hiện số dòng hợp lệ và trùng mã.

Ca cần kiểm tra thêm
Dấu phẩy trong câu hội thoại.

## B61085 · Kiểm tra XLSX

Với vai trò biên tập viên, tôi cần kiểm tra xlsx để hoàn thành mục tiêu “Nhập và kiểm duyệt hàng loạt”.

Yêu cầu kỹ thuật
Bỏ qua công thức, chặn ô sai định dạng.

Tiêu chí nghiệm thu
Báo số dòng, cột và lý do cụ thể.

Ca cần kiểm tra thêm
Workbook có nhiều sheet.

## B61087 · Duyệt theo lô

Với vai trò biên tập viên, tôi cần duyệt theo lô để hoàn thành mục tiêu “Nhập và kiểm duyệt hàng loạt”.

Yêu cầu kỹ thuật
Chỉ đưa dòng người dùng chọn vào nháp.

Tiêu chí nghiệm thu
Nhập lại cùng lô không trùng nội dung.

Ca cần kiểm tra thêm
Mất kết nối sau khi ghi.

## B61089 · Xuất báo cáo lỗi

Với vai trò biên tập viên, tôi cần xuất báo cáo lỗi để hoàn thành mục tiêu “Nhập và kiểm duyệt hàng loạt”.

Yêu cầu kỹ thuật
Cho tải dòng lỗi kèm hướng dẫn sửa.

Tiêu chí nghiệm thu
CSV an toàn khi mở bảng tính và giữ dấu.

Ca cần kiểm tra thêm
Nội dung bắt đầu bằng dấu bằng.

# Sentence Trainer · B61091

V7.1 · frontend · apps/web/src/features · POST /practice/sentences · Sentence, Token, Attempt

Phụ thuộc B61064

## B61092 · Nhập từng từ

Với vai trò học viên, tôi cần nhập từng từ để hoàn thành mục tiêu “Sentence Trainer”.

Yêu cầu kỹ thuật
Dùng Space để sang ô và Backspace quay lại ô trống.

Tiêu chí nghiệm thu
Gõ liên tục không mất ký tự hay giật focus.

Ca cần kiểm tra thêm
Nhập bằng bộ gõ đang composition.

## B61094 · Điều chỉnh độ khó

Với vai trò học viên, tôi cần điều chỉnh độ khó để hoàn thành mục tiêu “Sentence Trainer”.

Yêu cầu kỹ thuật
Bốn mức từ gợi chữ đầu đến nhập tự do.

Tiêu chí nghiệm thu
Chế độ thử thách ẩn độ dài và giới hạn gợi ý.

Ca cần kiểm tra thêm
Đổi độ khó khi đã nhập nửa câu.

## B61096 · Phân tích màu và IPA

Với vai trò học viên, tôi cần phân tích màu và ipa để hoàn thành mục tiêu “Sentence Trainer”.

Yêu cầu kỹ thuật
Hiện nhãn từ loại, IPA và nghĩa theo token.

Tiêu chí nghiệm thu
Đọc được loại từ ngay cả khi tắt màu.

Ca cần kiểm tra thêm
Token chưa có phiên âm.

## B61098 · Luyện dịch nhiều đáp án

Với vai trò học viên, tôi cần luyện dịch nhiều đáp án để hoàn thành mục tiêu “Sentence Trainer”.

Yêu cầu kỹ thuật
Đối chiếu tập câu hợp lệ theo phiên bản.

Tiêu chí nghiệm thu
Đáp án tương đương được duyệt đều tính đúng.

Ca cần kiểm tra thêm
Câu đúng khác trật tự mẫu.

# Không gian học tập trung · B61100

V7.1 · frontend · apps/web/src/features · PUT /preferences/focus · StudyPreference

Phụ thuộc B61091

## B61101 · Bật toàn màn hình

Với vai trò học viên, tôi cần bật toàn màn hình để hoàn thành mục tiêu “Không gian học tập trung”.

Yêu cầu kỹ thuật
Giữ nội dung và vị trí gõ khi đổi chế độ.

Tiêu chí nghiệm thu
Thoát bằng bàn phím và tiếp tục bình thường.

Ca cần kiểm tra thêm
Trình duyệt từ chối fullscreen.

## B61103 · Phím tắt

Với vai trò học viên, tôi cần phím tắt để hoàn thành mục tiêu “Không gian học tập trung”.

Yêu cầu kỹ thuật
Cho đổi phím phát lại, nộp, gợi ý và làm lại.

Tiêu chí nghiệm thu
Không bắt phím điều hướng khi đang sửa chữ.

Ca cần kiểm tra thêm
Hai phím tắt trùng nhau.

## B61105 · Đồng hồ phiên

Với vai trò học viên, tôi cần đồng hồ phiên để hoàn thành mục tiêu “Không gian học tập trung”.

Yêu cầu kỹ thuật
Tạm dừng khi mất hoạt động.

Tiêu chí nghiệm thu
Thời gian nghỉ không tính vào kết quả.

Ca cần kiểm tra thêm
Chuyển tab trên điện thoại.

## B61107 · Danh sách câu

Với vai trò học viên, tôi cần danh sách câu để hoàn thành mục tiêu “Không gian học tập trung”.

Yêu cầu kỹ thuật
Đánh dấu chưa làm, sai, đúng và đang chọn.

Tiêu chí nghiệm thu
Quay lại câu cũ không cộng số câu đã làm.

Ca cần kiểm tra thêm
Bỏ qua câu giữa bài.

# Chấm lỗi theo từ · B61109

V7.1 · backend · apps/api/src/modules · POST /grading/attempts · AnswerVariant, TokenError

Phụ thuộc B61091

## B61110 · Căn chỉnh từ

Với vai trò học viên, tôi cần căn chỉnh từ để hoàn thành mục tiêu “Chấm lỗi theo từ”.

Yêu cầu kỹ thuật
Tách lỗi thiếu, thừa và thay thế bằng khoảng cách từ.

Tiêu chí nghiệm thu
Thiếu một từ không làm đỏ toàn bộ phần sau.

Ca cần kiểm tra thêm
Hai từ giống nhau liên tiếp.

## B61112 · Chuẩn hóa đầu vào

Với vai trò học viên, tôi cần chuẩn hóa đầu vào để hoàn thành mục tiêu “Chấm lỗi theo từ”.

Yêu cầu kỹ thuật
Cấu hình chữ hoa, dấu câu và dạng viết tắt.

Tiêu chí nghiệm thu
Hai đáp án chỉ khác dấu hợp lệ nhận cùng điểm.

Ca cần kiểm tra thêm
Câu toàn dấu câu.

## B61114 · Tính điểm lần đầu

Với vai trò học viên, tôi cần tính điểm lần đầu để hoàn thành mục tiêu “Chấm lỗi theo từ”.

Yêu cầu kỹ thuật
Ghi tỷ lệ chính xác trước khi xem gợi ý.

Tiêu chí nghiệm thu
Làm lại không ghi đè số liệu gốc.

Ca cần kiểm tra thêm
Nộp lại trùng request.

## B61116 · Tổng kết phiên

Với vai trò học viên, tôi cần tổng kết phiên để hoàn thành mục tiêu “Chấm lỗi theo từ”.

Yêu cầu kỹ thuật
Tách câu đúng ngay, dùng trợ giúp và sai.

Tiêu chí nghiệm thu
Tổng số câu khớp lịch sử và lọc được lỗi.

Ca cần kiểm tra thêm
Thoát trước câu đầu.

# Trình phát bài nghe · B61118

V7.2 · frontend · apps/web/src/features · GET /lessons/{id}/tracks · Track, Cue

Phụ thuộc B61073

## B61119 · Nghe toàn bài

Với vai trò học viên, tôi cần nghe toàn bài để hoàn thành mục tiêu “Trình phát bài nghe”.

Yêu cầu kỹ thuật
Điều khiển tốc độ từ 0.5 đến 2 lần.

Tiêu chí nghiệm thu
Đổi tốc độ không đặt lại vị trí.

Ca cần kiểm tra thêm
Tệp tải chậm.

## B61121 · Lặp đoạn A–B

Với vai trò học viên, tôi cần lặp đoạn a–b để hoàn thành mục tiêu “Trình phát bài nghe”.

Yêu cầu kỹ thuật
Giới hạn phát trong hai mốc được chọn.

Tiêu chí nghiệm thu
Tới B quay về A, bỏ lặp phát tiếp.

Ca cần kiểm tra thêm
Mốc cuối nhỏ hơn đầu.

## B61123 · Đồng bộ phụ đề

Với vai trò học viên, tôi cần đồng bộ phụ đề để hoàn thành mục tiêu “Trình phát bài nghe”.

Yêu cầu kỹ thuật
Đổi cue đang sáng khi phát hoặc tua.

Tiêu chí nghiệm thu
Tua tới giữa câu vẫn chọn đúng cue.

Ca cần kiểm tra thêm
Khoảng lặng không có cue.

## B61125 · Nhớ vị trí

Với vai trò học viên, tôi cần nhớ vị trí để hoàn thành mục tiêu “Trình phát bài nghe”.

Yêu cầu kỹ thuật
Lưu mốc nghe theo tài khoản và phiên bản.

Tiêu chí nghiệm thu
Mở thiết bị khác quay lại đúng đoạn.

Ca cần kiểm tra thêm
Bản thay thế có thời lượng ngắn hơn.

# Nghe chép nâng cao · B61127

V7.2 · frontend · apps/web/src/features · POST /dictations · DictationSession

Phụ thuộc B61118, B61109

## B61128 · Nghe từng câu

Với vai trò học viên, tôi cần nghe từng câu để hoàn thành mục tiêu “Nghe chép nâng cao”.

Yêu cầu kỹ thuật
Tách câu từ track và đánh dấu câu khó.

Tiêu chí nghiệm thu
Lặp câu không đổi câu đang viết.

Ca cần kiểm tra thêm
Bấm nghe liên tiếp.

## B61130 · Chế độ thi nghe

Với vai trò học viên, tôi cần chế độ thi nghe để hoàn thành mục tiêu “Nghe chép nâng cao”.

Yêu cầu kỹ thuật
Giới hạn số lần phát theo cấu hình.

Tiêu chí nghiệm thu
Ẩn phụ đề đến khi kết thúc.

Ca cần kiểm tra thêm
Tải lại sau khi hết lượt nghe.

## B61132 · Phản hồi tức thì

Với vai trò học viên, tôi cần phản hồi tức thì để hoàn thành mục tiêu “Nghe chép nâng cao”.

Yêu cầu kỹ thuật
Hiển thị từ thiếu và từ thừa bên cạnh bản chép.

Tiêu chí nghiệm thu
Giữ nguyên bản nhập khi xem giải thích.

Ca cần kiểm tra thêm
Lỗi ở từ cuối.

## B61134 · Chỉ luyện câu sai

Với vai trò học viên, tôi cần chỉ luyện câu sai để hoàn thành mục tiêu “Nghe chép nâng cao”.

Yêu cầu kỹ thuật
Tạo hàng đợi từ lượt làm đã chọn.

Tiêu chí nghiệm thu
Không chứa câu đúng hoặc câu trùng.

Ca cần kiểm tra thêm
Lượt đạt 100 phần trăm.

# Chuỗi podcast và video dọc · B61136

V7.2 · admin · apps/admin/src/features · PUT /admin/series/{id} · Series, Episode, Clip

Phụ thuộc B61028, B61073

## B61137 · Tạo mùa và tập

Với vai trò nhà sản xuất, tôi cần tạo mùa và tập để hoàn thành mục tiêu “Chuỗi podcast và video dọc”.

Yêu cầu kỹ thuật
Định danh thứ tự theo mùa và tập.

Tiêu chí nghiệm thu
Không có hai tập cùng số trong một mùa.

Ca cần kiểm tra thêm
Chuyển tập sang mùa khác.

## B61139 · Chọn đoạn ngắn

Với vai trò nhà sản xuất, tôi cần chọn đoạn ngắn để hoàn thành mục tiêu “Chuỗi podcast và video dọc”.

Yêu cầu kỹ thuật
Chọn đoạn theo cue và xem trước khung 9 trên 16.

Tiêu chí nghiệm thu
Clip giữ liên kết tới tập và bài tương ứng.

Ca cần kiểm tra thêm
Mốc cắt vượt thời lượng.

## B61141 · Chỉnh phụ đề

Với vai trò nhà sản xuất, tôi cần chỉnh phụ đề để hoàn thành mục tiêu “Chuỗi podcast và video dọc”.

Yêu cầu kỹ thuật
Điều chỉnh thời điểm kết thúc và xuống dòng.

Tiêu chí nghiệm thu
Xuất SRT và VTT không chồng cue.

Ca cần kiểm tra thêm
Hai câu có cùng giờ bắt đầu.

## B61143 · Gắn lời mời luyện tập

Với vai trò nhà sản xuất, tôi cần gắn lời mời luyện tập để hoàn thành mục tiêu “Chuỗi podcast và video dọc”.

Yêu cầu kỹ thuật
Sinh liên kết theo tập và kênh.

Tiêu chí nghiệm thu
Đường dẫn mở đúng bài với nguồn đo lường.

Ca cần kiểm tra thêm
Bài liên kết đã bị gỡ.

# Từ điển cá nhân · B61145

V7.3 · frontend · apps/web/src/features · POST /notebook/words · Lexeme, Sense, SavedContext

Phụ thuộc B61091

## B61146 · Tra từ trong câu

Với vai trò học viên, tôi cần tra từ trong câu để hoàn thành mục tiêu “Từ điển cá nhân”.

Yêu cầu kỹ thuật
Gắn nghĩa theo ngữ cảnh thay vì chỉ từ gốc.

Tiêu chí nghiệm thu
Hiển thị đúng nghĩa và câu gốc.

Ca cần kiểm tra thêm
Từ đa nghĩa như bank.

## B61148 · Lưu bộ từ

Với vai trò học viên, tôi cần lưu bộ từ để hoàn thành mục tiêu “Từ điển cá nhân”.

Yêu cầu kỹ thuật
Gắn tag và chủ đề cá nhân.

Tiêu chí nghiệm thu
Lưu cùng nghĩa hai lần không tạo trùng.

Ca cần kiểm tra thêm
Hai nghĩa khác nhau cùng từ.

## B61150 · Nghe US và UK

Với vai trò học viên, tôi cần nghe us và uk để hoàn thành mục tiêu “Từ điển cá nhân”.

Yêu cầu kỹ thuật
Chọn giọng theo thiết lập cá nhân.

Tiêu chí nghiệm thu
Giọng thiếu có nhãn dự phòng.

Ca cần kiểm tra thêm
Thiết bị không có giọng Anh.

## B61152 · Thêm vào thẻ ôn

Với vai trò học viên, tôi cần thêm vào thẻ ôn để hoàn thành mục tiêu “Từ điển cá nhân”.

Yêu cầu kỹ thuật
Đồng bộ nghĩa và ví dụ sang FSRS.

Tiêu chí nghiệm thu
Thêm lại không đặt lại lịch ôn cũ.

Ca cần kiểm tra thêm
Thẻ đã quá hạn.

# Ôn thẻ theo ngữ cảnh · B61154

V7.3 · backend · apps/api/src/modules · POST /cards/review · Card, ReviewLog

Phụ thuộc B61145

## B61155 · Chọn dạng gợi nhớ

Với vai trò học viên, tôi cần chọn dạng gợi nhớ để hoàn thành mục tiêu “Ôn thẻ theo ngữ cảnh”.

Yêu cầu kỹ thuật
Đảo chiều Anh Việt theo loại thẻ.

Tiêu chí nghiệm thu
Mặt trước không chứa đáp án bị ẩn.

Ca cần kiểm tra thêm
Câu ví dụ chứa chính từ cần nhớ.

## B61157 · Sắp lịch FSRS

Với vai trò học viên, tôi cần sắp lịch fsrs để hoàn thành mục tiêu “Ôn thẻ theo ngữ cảnh”.

Yêu cầu kỹ thuật
Tính lịch từ đánh giá và thời gian máy chủ.

Tiêu chí nghiệm thu
Một sự kiện chỉ cập nhật lịch một lần.

Ca cần kiểm tra thêm
Gửi đánh giá trùng.

## B61159 · Quản lý thẻ khó

Với vai trò học viên, tôi cần quản lý thẻ khó để hoàn thành mục tiêu “Ôn thẻ theo ngữ cảnh”.

Yêu cầu kỹ thuật
Đánh dấu thẻ sai nhiều lần.

Tiêu chí nghiệm thu
Tách được nhóm cần xem lại nghĩa.

Ca cần kiểm tra thêm
Thẻ vừa tạm ngừng.

## B61161 · Thống kê ghi nhớ

Với vai trò học viên, tôi cần thống kê ghi nhớ để hoàn thành mục tiêu “Ôn thẻ theo ngữ cảnh”.

Yêu cầu kỹ thuật
Tách số thẻ đến hạn và số đã ôn.

Tiêu chí nghiệm thu
Số đếm thống nhất với danh sách.

Ca cần kiểm tra thêm
Qua nửa đêm giờ Việt Nam.

# Luyện viết · B61163

V7.4 · frontend · apps/web/src/features · POST /writing/attempts · WritingPrompt, DraftAnswer

Phụ thuộc B61109

## B61164 · Sắp xếp câu

Với vai trò học viên, tôi cần sắp xếp câu để hoàn thành mục tiêu “Luyện viết”.

Yêu cầu kỹ thuật
Chọn từ theo thứ tự bằng chuột hoặc bàn phím.

Tiêu chí nghiệm thu
Mỗi token chỉ được dùng đúng số lần.

Ca cần kiểm tra thêm
Câu có hai từ the.

## B61166 · Điền khuyết

Với vai trò học viên, tôi cần điền khuyết để hoàn thành mục tiêu “Luyện viết”.

Yêu cầu kỹ thuật
Hỗ trợ nhiều khoảng trống trong một câu.

Tiêu chí nghiệm thu
Báo kết quả từng ô và cả câu.

Ca cần kiểm tra thêm
Bỏ trống ô giữa.

## B61168 · Viết lại câu

Với vai trò học viên, tôi cần viết lại câu để hoàn thành mục tiêu “Luyện viết”.

Yêu cầu kỹ thuật
Hiển thị từ khóa phải dùng và nghĩa cần giữ.

Tiêu chí nghiệm thu
Kiểm tra được các biến thể đã biên tập.

Ca cần kiểm tra thêm
Thiếu từ khóa bắt buộc.

## B61170 · Viết tự do

Với vai trò học viên, tôi cần viết tự do để hoàn thành mục tiêu “Luyện viết”.

Yêu cầu kỹ thuật
Lưu bản nháp riêng cho từng đề.

Tiêu chí nghiệm thu
Mở lại đúng văn bản và số từ.

Ca cần kiểm tra thêm
Hai tab sửa cùng đề.

# Ngữ pháp trong ngữ cảnh · B61172

V7.4 · frontend · apps/web/src/features · GET /grammar/{id} · GrammarRule, Span

Phụ thuộc B61163

## B61173 · Tách thành phần câu

Với vai trò học viên, tôi cần tách thành phần câu để hoàn thành mục tiêu “Ngữ pháp trong ngữ cảnh”.

Yêu cầu kỹ thuật
Hiện chủ ngữ, động từ, bổ ngữ và trạng ngữ.

Tiêu chí nghiệm thu
Mỗi nhãn trỏ đúng cụm từ.

Ca cần kiểm tra thêm
Câu bị động có nhiều cụm danh từ.

## B61175 · Giải thích thì

Với vai trò học viên, tôi cần giải thích thì để hoàn thành mục tiêu “Ngữ pháp trong ngữ cảnh”.

Yêu cầu kỹ thuật
Gắn quy tắc và ví dụ đã duyệt.

Tiêu chí nghiệm thu
Hiện đúng lý do chia động từ.

Ca cần kiểm tra thêm
Cấu trúc có hai mệnh đề.

## B61177 · Sửa lỗi có hướng dẫn

Với vai trò học viên, tôi cần sửa lỗi có hướng dẫn để hoàn thành mục tiêu “Ngữ pháp trong ngữ cảnh”.

Yêu cầu kỹ thuật
Chọn lỗi rồi thử sửa trước khi hiện đáp án.

Tiêu chí nghiệm thu
Lần sửa được lưu tách với lần đầu.

Ca cần kiểm tra thêm
Sửa đúng từ nhưng sai vị trí.

## B61179 · Bài tập liên quan

Với vai trò học viên, tôi cần bài tập liên quan để hoàn thành mục tiêu “Ngữ pháp trong ngữ cảnh”.

Yêu cầu kỹ thuật
Tạo danh sách bài theo cùng quy tắc.

Tiêu chí nghiệm thu
Không đề xuất bài chưa được công bố.

Ca cần kiểm tra thêm
Quy tắc chưa có bài liên kết.

# Shadowing và ghi âm · B61181

V7.5 · frontend · apps/web/src/features · POST /recordings · Recording, Consent

Phụ thuộc B61118

## B61182 · Hỏi quyền micro

Với vai trò học viên, tôi cần hỏi quyền micro để hoàn thành mục tiêu “Shadowing và ghi âm”.

Yêu cầu kỹ thuật
Chỉ khởi động thu sau thao tác đồng ý.

Tiêu chí nghiệm thu
Từ chối vẫn nghe được câu mẫu.

Ca cần kiểm tra thêm
Thiết bị thiếu micro.

## B61184 · Luyện nhại theo vai

Với vai trò học viên, tôi cần luyện nhại theo vai để hoàn thành mục tiêu “Shadowing và ghi âm”.

Yêu cầu kỹ thuật
Gắn vai người nói và chèn khoảng nghỉ.

Tiêu chí nghiệm thu
Đúng lượt vai đã chọn thì dừng để luyện.

Ca cần kiểm tra thêm
Đổi vai giữa bài.

## B61186 · So sánh bản thu

Với vai trò học viên, tôi cần so sánh bản thu để hoàn thành mục tiêu “Shadowing và ghi âm”.

Yêu cầu kỹ thuật
Chuyển qua lại bản mẫu và bản cá nhân.

Tiêu chí nghiệm thu
Hai bản không phát chồng nhau.

Ca cần kiểm tra thêm
Rời trang khi đang thu.

## B61188 · Xóa bản ghi

Với vai trò học viên, tôi cần xóa bản ghi để hoàn thành mục tiêu “Shadowing và ghi âm”.

Yêu cầu kỹ thuật
Dọn tệp và liên kết lưu trữ theo chính sách.

Tiêu chí nghiệm thu
Không tải lại được sau xóa.

Ca cần kiểm tra thêm
Yêu cầu xóa khi đang xử lý.

# Đọc hiểu và ngân hàng đề · B61190

V7.5 · backend · apps/api/src/modules · POST /exams/{id}/submit · Passage, Question, ExamRun

Phụ thuộc B61109

## B61191 · Tạo đoạn đọc

Với vai trò học viên, tôi cần tạo đoạn đọc để hoàn thành mục tiêu “Đọc hiểu và ngân hàng đề”.

Yêu cầu kỹ thuật
Lưu nguồn, trình độ và chú giải.

Tiêu chí nghiệm thu
Mở chú giải không làm mất vị trí đọc.

Ca cần kiểm tra thêm
Bài dài trên thiết bị nhỏ.

## B61193 · Ngân hàng câu hỏi

Với vai trò học viên, tôi cần ngân hàng câu hỏi để hoàn thành mục tiêu “Đọc hiểu và ngân hàng đề”.

Yêu cầu kỹ thuật
Trộn theo tỷ lệ kỹ năng và độ khó.

Tiêu chí nghiệm thu
Đề không trùng câu và đủ số lượng.

Ca cần kiểm tra thêm
Kho thiếu câu phù hợp.

## B61195 · Chấm bài thi

Với vai trò học viên, tôi cần chấm bài thi để hoàn thành mục tiêu “Đọc hiểu và ngân hàng đề”.

Yêu cầu kỹ thuật
Khóa phiên bản đề và chấm trên máy chủ.

Tiêu chí nghiệm thu
Không chấp nhận điểm client gửi.

Ca cần kiểm tra thêm
Hai lần nộp đồng thời.

## B61197 · Giải thích kết quả

Với vai trò học viên, tôi cần giải thích kết quả để hoàn thành mục tiêu “Đọc hiểu và ngân hàng đề”.

Yêu cầu kỹ thuật
Tô đoạn văn bản chứa bằng chứng.

Tiêu chí nghiệm thu
Chỉ hiện đáp án sau khi nộp.

Ca cần kiểm tra thêm
Người khác truy cập kết quả.

# Sổ lỗi cá nhân · B61199

V7.6 · backend · apps/api/src/modules · GET /mistakes · Mistake, MistakeSource

Phụ thuộc B61109

## B61200 · Thu lỗi từ nhiều kỹ năng

Với vai trò học viên, tôi cần thu lỗi từ nhiều kỹ năng để hoàn thành mục tiêu “Sổ lỗi cá nhân”.

Yêu cầu kỹ thuật
Ghi dấu lỗi nghe, viết và dùng từ theo lượt.

Tiêu chí nghiệm thu
Truy ngược được nguồn và câu sai.

Ca cần kiểm tra thêm
Gửi cùng một sự kiện hai lần.

## B61202 · Nhóm lỗi

Với vai trò học viên, tôi cần nhóm lỗi để hoàn thành mục tiêu “Sổ lỗi cá nhân”.

Yêu cầu kỹ thuật
Gom theo từ gốc và loại lỗi.

Tiêu chí nghiệm thu
Hiển thị tần suất và lần gần nhất.

Ca cần kiểm tra thêm
Hai loại lỗi cùng từ.

## B61204 · Làm lại có chọn lọc

Với vai trò học viên, tôi cần làm lại có chọn lọc để hoàn thành mục tiêu “Sổ lỗi cá nhân”.

Yêu cầu kỹ thuật
Tạo phiên luyện từ bộ lọc lỗi.

Tiêu chí nghiệm thu
Chỉ có lỗi của đúng tài khoản.

Ca cần kiểm tra thêm
Lỗi tham chiếu bài bị ẩn.

## B61206 · Xác nhận đã sửa

Với vai trò học viên, tôi cần xác nhận đã sửa để hoàn thành mục tiêu “Sổ lỗi cá nhân”.

Yêu cầu kỹ thuật
Giảm ưu tiên sau ba lần đúng độc lập.

Tiêu chí nghiệm thu
Vẫn tra được lịch sử cũ.

Ca cần kiểm tra thêm
Đúng sau khi xem gợi ý.

# Ôn tập hôm nay · B61208

V7.6 · backend · apps/api/src/modules · GET /review/today · DailyPlan, DailyItem

Phụ thuộc B61199, B61154

## B61209 · Tạo lịch theo thời lượng

Với vai trò học viên, tôi cần tạo lịch theo thời lượng để hoàn thành mục tiêu “Ôn tập hôm nay”.

Yêu cầu kỹ thuật
Phân bổ thẻ, câu sai và bài mới.

Tiêu chí nghiệm thu
Không vượt ngân sách phút đã chọn.

Ca cần kiểm tra thêm
Chỉ có năm phút.

## B61211 · Chọn ưu tiên

Với vai trò học viên, tôi cần chọn ưu tiên để hoàn thành mục tiêu “Ôn tập hôm nay”.

Yêu cầu kỹ thuật
Dùng ngày đến hạn, lần sai và mức khó.

Tiêu chí nghiệm thu
Mục đã hoàn thành không lặp trong cùng lịch.

Ca cần kiểm tra thêm
Hàng đợi quá hạn rất dài.

## B61213 · Điều chỉnh giữa ngày

Với vai trò học viên, tôi cần điều chỉnh giữa ngày để hoàn thành mục tiêu “Ôn tập hôm nay”.

Yêu cầu kỹ thuật
Tạo lại phần chưa làm khi đổi mục tiêu.

Tiêu chí nghiệm thu
Phần đã làm được giữ nguyên.

Ca cần kiểm tra thêm
Giảm mục tiêu xuống dưới thời gian đã học.

## B61215 · Báo cáo cuối phiên

Với vai trò học viên, tôi cần báo cáo cuối phiên để hoàn thành mục tiêu “Ôn tập hôm nay”.

Yêu cầu kỹ thuật
Hiện kết quả và đề xuất phiên tiếp theo.

Tiêu chí nghiệm thu
Tổng thời lượng không tính thời gian nghỉ.

Ca cần kiểm tra thêm
Đóng tab trước khi lưu.

# Bảng xếp hạng tự nguyện · B61217

V7.7 · backend · apps/api/src/modules · GET /leaderboards · ActiveSession, Ranking

Phụ thuộc B61208

## B61218 · Xác minh thời gian hoạt động

Với vai trò học viên, tôi cần xác minh thời gian hoạt động để hoàn thành mục tiêu “Bảng xếp hạng tự nguyện”.

Yêu cầu kỹ thuật
Gom khoảng học hợp lệ từ phiên máy chủ.

Tiêu chí nghiệm thu
Hai thiết bị học đồng thời không nhân đôi phút.

Ca cần kiểm tra thêm
Tab nền không hoạt động.

## B61220 · Bảng thời gian và chuỗi

Với vai trò học viên, tôi cần bảng thời gian và chuỗi để hoàn thành mục tiêu “Bảng xếp hạng tự nguyện”.

Yêu cầu kỹ thuật
Xếp top 50 theo 30 ngày và toàn thời gian.

Tiêu chí nghiệm thu
Có thứ tự ổn định khi bằng điểm.

Ca cần kiểm tra thêm
Hai người có cùng thời lượng.

## B61222 · Ẩn danh

Với vai trò học viên, tôi cần ẩn danh để hoàn thành mục tiêu “Bảng xếp hạng tự nguyện”.

Yêu cầu kỹ thuật
Chỉ tham gia sau khi bật và dùng biệt danh.

Tiêu chí nghiệm thu
Tắt tham gia loại tên khỏi kết quả công khai.

Ca cần kiểm tra thêm
Gọi trực tiếp dữ liệu đã cache.

## B61224 · Thống kê cá nhân

Với vai trò học viên, tôi cần thống kê cá nhân để hoàn thành mục tiêu “Bảng xếp hạng tự nguyện”.

Yêu cầu kỹ thuật
Đặt vị trí riêng bên cạnh top công khai.

Tiêu chí nghiệm thu
Ngoài top vẫn thấy hạng bản thân.

Ca cần kiểm tra thêm
Học viên chưa tham gia.

# Động lực học · B61226

V7.7 · backend · apps/api/src/modules · GET /rewards · XpEntry, Badge

Phụ thuộc B61217

## B61227 · Thưởng XP

Với vai trò học viên, tôi cần thưởng xp để hoàn thành mục tiêu “Động lực học”.

Yêu cầu kỹ thuật
Chốt sự kiện theo người, bài và ngày.

Tiêu chí nghiệm thu
Làm lại không nhận XP vô hạn.

Ca cần kiểm tra thêm
Hai phiên cùng hoàn thành.

## B61229 · Chuỗi ngày học

Với vai trò học viên, tôi cần chuỗi ngày học để hoàn thành mục tiêu “Động lực học”.

Yêu cầu kỹ thuật
Chốt ngày theo múi giờ đã chọn.

Tiêu chí nghiệm thu
Không mất chuỗi khi đồng bộ muộn hợp lệ.

Ca cần kiểm tra thêm
Ngày cuối tháng.

## B61231 · Huy hiệu kỹ năng

Với vai trò học viên, tôi cần huy hiệu kỹ năng để hoàn thành mục tiêu “Động lực học”.

Yêu cầu kỹ thuật
Cấp huy hiệu khi đạt mốc thành thạo.

Tiêu chí nghiệm thu
Mỗi mốc chỉ cấp một lần.

Ca cần kiểm tra thêm
Sửa điều kiện sau khi cấp.

## B61233 · Nhiệm vụ tuần

Với vai trò học viên, tôi cần nhiệm vụ tuần để hoàn thành mục tiêu “Động lực học”.

Yêu cầu kỹ thuật
Theo dõi các mục tiêu ngắn theo hồ sơ.

Tiêu chí nghiệm thu
Sang tuần lưu lịch sử và đặt lại tiến độ.

Ca cần kiểm tra thêm
Người mới tham gia giữa tuần.

# Trung tâm kiến thức · B61235

V7.8 · admin · apps/admin/src/features · POST /admin/articles · Article, ArticleVersion

Phụ thuộc B61019

## B61236 · Soạn bài và danh mục

Với vai trò biên tập viên, tôi cần soạn bài và danh mục để hoàn thành mục tiêu “Trung tâm kiến thức”.

Yêu cầu kỹ thuật
Biên tập tiêu đề, tóm tắt, tag và nội dung an toàn.

Tiêu chí nghiệm thu
Xem trước giống trang công khai.

Ca cần kiểm tra thêm
Nội dung dán có mã nhúng lạ.

## B61238 · Gắn bài thực hành

Với vai trò biên tập viên, tôi cần gắn bài thực hành để hoàn thành mục tiêu “Trung tâm kiến thức”.

Yêu cầu kỹ thuật
Liên kết đoạn lý thuyết với một bài Learn.

Tiêu chí nghiệm thu
Lời mời mở đúng chủ đề.

Ca cần kiểm tra thêm
Bài đích bị gỡ.

## B61240 · Đa ngôn ngữ bài viết

Với vai trò biên tập viên, tôi cần đa ngôn ngữ bài viết để hoàn thành mục tiêu “Trung tâm kiến thức”.

Yêu cầu kỹ thuật
Thiết lập bản dịch và ngôn ngữ gốc.

Tiêu chí nghiệm thu
Thiếu bản dịch hiển thị nhãn ngôn ngữ thật.

Ca cần kiểm tra thêm
Hai slug trùng nhau.

## B61242 · Đánh dấu đọc sau

Với vai trò biên tập viên, tôi cần đánh dấu đọc sau để hoàn thành mục tiêu “Trung tâm kiến thức”.

Yêu cầu kỹ thuật
Lưu và gỡ dấu cá nhân.

Tiêu chí nghiệm thu
Đồng bộ được trên thiết bị khác.

Ca cần kiểm tra thêm
Bài bị ẩn sau khi lưu.

# Khám phá nội dung · B61244

V7.8 · frontend · apps/web/src/features · GET /sitemap.xml · ArticleVersion, Redirect

Phụ thuộc B61235

## B61245 · Lập chỉ mục

Với vai trò người đọc, tôi cần lập chỉ mục để hoàn thành mục tiêu “Khám phá nội dung”.

Yêu cầu kỹ thuật
Sinh sitemap từ bài công khai.

Tiêu chí nghiệm thu
Không liệt kê bài nháp hoặc tài nguyên riêng.

Ca cần kiểm tra thêm
Gỡ bài sau khi tạo sitemap.

## B61247 · Trang chia sẻ

Với vai trò người đọc, tôi cần trang chia sẻ để hoàn thành mục tiêu “Khám phá nội dung”.

Yêu cầu kỹ thuật
Hiển thị tiêu đề, ảnh và mô tả theo locale.

Tiêu chí nghiệm thu
Preview đúng đường dẫn chuẩn.

Ca cần kiểm tra thêm
Thiếu ảnh minh họa.

## B61249 · Tìm kiếm toàn trang

Với vai trò người đọc, tôi cần tìm kiếm toàn trang để hoàn thành mục tiêu “Khám phá nội dung”.

Yêu cầu kỹ thuật
Lọc khóa, tập và bài viết theo ngôn ngữ.

Tiêu chí nghiệm thu
Tìm không dấu được tiêu đề tiếng Việt.

Ca cần kiểm tra thêm
Không có kết quả.

## B61251 · Chuyển hướng slug

Với vai trò người đọc, tôi cần chuyển hướng slug để hoàn thành mục tiêu “Khám phá nội dung”.

Yêu cầu kỹ thuật
Lưu ánh xạ khi đổi tên bài.

Tiêu chí nghiệm thu
URL cũ chỉ chuyển hướng một lần.

Ca cần kiểm tra thêm
Hai lần đổi tên liên tiếp.

# Phân tích học tập · B61253

V7.9 · frontend · apps/web/src/features · GET /insights · DailyMetric, SkillMetric

Phụ thuộc B61208

## B61254 · Lịch nhiệt hoạt động

Với vai trò học viên, tôi cần lịch nhiệt hoạt động để hoàn thành mục tiêu “Phân tích học tập”.

Yêu cầu kỹ thuật
Tổng hợp số phút theo ngày địa phương.

Tiêu chí nghiệm thu
Xem được ngày trống và ngày đạt mục tiêu.

Ca cần kiểm tra thêm
Năm nhuận.

## B61256 · Biểu đồ năng lực

Với vai trò học viên, tôi cần biểu đồ năng lực để hoàn thành mục tiêu “Phân tích học tập”.

Yêu cầu kỹ thuật
Tách kết quả từng kỹ năng có đủ mẫu.

Tiêu chí nghiệm thu
Chưa có dữ liệu không bị tính là điểm 0.

Ca cần kiểm tra thêm
Chỉ học một kỹ năng.

## B61258 · So sánh theo tuần

Với vai trò học viên, tôi cần so sánh theo tuần để hoàn thành mục tiêu “Phân tích học tập”.

Yêu cầu kỹ thuật
So cùng số ngày và cùng loại bài.

Tiêu chí nghiệm thu
Phân biệt chưa học và chưa đồng bộ.

Ca cần kiểm tra thêm
Tuần trước không có lượt.

## B61260 · Báo cáo tập podcast

Với vai trò học viên, tôi cần báo cáo tập podcast để hoàn thành mục tiêu “Phân tích học tập”.

Yêu cầu kỹ thuật
Theo dõi từ mở tập đến hoàn thành bài.

Tiêu chí nghiệm thu
Chỉ số theo nguồn không lộ tên người học.

Ca cần kiểm tra thêm
Cùng người mở nhiều lần.

# Nhắc học và thông báo · B61262

V7.9 · worker · apps/worker · PUT /notifications · Preference, Delivery

Phụ thuộc B61208

## B61263 · Lịch nhắc

Với vai trò học viên, tôi cần lịch nhắc để hoàn thành mục tiêu “Nhắc học và thông báo”.

Yêu cầu kỹ thuật
Chọn giờ, ngày và kênh tự nguyện.

Tiêu chí nghiệm thu
Tôn trọng giờ yên lặng.

Ca cần kiểm tra thêm
Đổi múi giờ.

## B61265 · Hộp thông báo

Với vai trò học viên, tôi cần hộp thông báo để hoàn thành mục tiêu “Nhắc học và thông báo”.

Yêu cầu kỹ thuật
Đánh dấu đã đọc từng mục hoặc cả nhóm.

Tiêu chí nghiệm thu
Số chưa đọc khớp dữ liệu máy chủ.

Ca cần kiểm tra thêm
Mở hai thiết bị.

## B61267 · Gửi lại an toàn

Với vai trò học viên, tôi cần gửi lại an toàn để hoàn thành mục tiêu “Nhắc học và thông báo”.

Yêu cầu kỹ thuật
Dùng mã lần gửi và số lần thử tối đa.

Tiêu chí nghiệm thu
Không gửi hai thư khi worker chạy lại.

Ca cần kiểm tra thêm
Nhà cung cấp tạm lỗi.

## B61269 · Hủy đăng ký

Với vai trò học viên, tôi cần hủy đăng ký để hoàn thành mục tiêu “Nhắc học và thông báo”.

Yêu cầu kỹ thuật
Thu hồi lựa chọn trước khi gửi.

Tiêu chí nghiệm thu
Job đang chờ kiểm tra lại trạng thái.

Ca cần kiểm tra thêm
Hủy ngay trước giờ gửi.

# Sản xuất video đa định dạng · B61271

V7.9 · worker · apps/worker · POST /studio/renders · RenderJob, RenderOutput

Phụ thuộc B61136

## B61272 · Bản ngang 16 trên 9

Với vai trò nhà sản xuất, tôi cần bản ngang 16 trên 9 để hoàn thành mục tiêu “Sản xuất video đa định dạng”.

Yêu cầu kỹ thuật
Dựng thử từ kịch bản và media có quyền.

Tiêu chí nghiệm thu
Khung 1920×1080 khớp thời lượng nguồn.

Ca cần kiểm tra thêm
Thiếu một đoạn hình.

## B61274 · Bản dọc 9 trên 16

Với vai trò nhà sản xuất, tôi cần bản dọc 9 trên 16 để hoàn thành mục tiêu “Sản xuất video đa định dạng”.

Yêu cầu kỹ thuật
Áp vùng an toàn và ngắt dòng phụ đề.

Tiêu chí nghiệm thu
Khung 1080×1920 không cắt chữ.

Ca cần kiểm tra thêm
Lời thoại song ngữ dài.

## B61276 · Quản lý hàng đợi

Với vai trò nhà sản xuất, tôi cần quản lý hàng đợi để hoàn thành mục tiêu “Sản xuất video đa định dạng”.

Yêu cầu kỹ thuật
Khóa theo edition, mẫu và kích thước.

Tiêu chí nghiệm thu
Gọi lặp trả cùng job khi đang chạy.

Ca cần kiểm tra thêm
Worker bị ngắt giữa chừng.

## B61278 · Kiểm duyệt bản dựng

Với vai trò nhà sản xuất, tôi cần kiểm duyệt bản dựng để hoàn thành mục tiêu “Sản xuất video đa định dạng”.

Yêu cầu kỹ thuật
So sánh bản xem trước với cue và nguồn.

Tiêu chí nghiệm thu
Phiên bản chưa duyệt không được gửi đi.

Ca cần kiểm tra thêm
Sửa kịch bản sau render.

# Lịch phát hành đa kênh · B61280

V7.9 · worker · apps/worker · POST /studio/publications · Publication, ChannelGrant

Phụ thuộc B61271

## B61281 · Kết nối kênh

Với vai trò nhà sản xuất, tôi cần kết nối kênh để hoàn thành mục tiêu “Lịch phát hành đa kênh”.

Yêu cầu kỹ thuật
Chọn đúng tài khoản đích và quyền tối thiểu.

Tiêu chí nghiệm thu
Chỉ hiển thị tên kênh đã kết nối.

Ca cần kiểm tra thêm
Quyền bị thu hồi.

## B61283 · Lịch xuất bản

Với vai trò nhà sản xuất, tôi cần lịch xuất bản để hoàn thành mục tiêu “Lịch phát hành đa kênh”.

Yêu cầu kỹ thuật
Lưu múi giờ và lịch theo từng kênh.

Tiêu chí nghiệm thu
Xem trước giờ địa phương trước khi xác nhận.

Ca cần kiểm tra thêm
Chọn ngày quá khứ.

## B61285 · Duyệt đăng

Với vai trò nhà sản xuất, tôi cần duyệt đăng để hoàn thành mục tiêu “Lịch phát hành đa kênh”.

Yêu cầu kỹ thuật
Yêu cầu xác nhận riêng cho YouTube, Reels và TikTok.

Tiêu chí nghiệm thu
Chỉ đăng bản đã duyệt, ghi ID bên ngoài.

Ca cần kiểm tra thêm
Timeout sau khi nền tảng đã nhận.

## B61287 · Đối soát liên kết

Với vai trò nhà sản xuất, tôi cần đối soát liên kết để hoàn thành mục tiêu “Lịch phát hành đa kênh”.

Yêu cầu kỹ thuật
Đọc trạng thái xuất bản và liên kết về Learn.

Tiêu chí nghiệm thu
Kênh lỗi có thể thử riêng, không đăng trùng kênh khác.

Ca cần kiểm tra thêm
Video bị ẩn ở kênh đích.

# Gia sư AI · B61289

V8 · backend · apps/api/src/modules · POST /tutor/feedback · Inference, Budget

Phụ thuộc B61163, B61181

## B61290 · Phản hồi bài viết

Với vai trò học viên, tôi cần phản hồi bài viết để hoàn thành mục tiêu “Gia sư AI”.

Yêu cầu kỹ thuật
Trả câu gốc, gợi ý và giải thích theo trình độ.

Tiêu chí nghiệm thu
Không ghi đè bài do học viên nhập.

Ca cần kiểm tra thêm
Phản hồi sai định dạng.

## B61292 · Luyện phát âm

Với vai trò học viên, tôi cần luyện phát âm để hoàn thành mục tiêu “Gia sư AI”.

Yêu cầu kỹ thuật
Dùng bộ đánh giá chuyên dụng khi có đồng ý.

Tiêu chí nghiệm thu
Thiếu độ tin cậy thì yêu cầu thu lại.

Ca cần kiểm tra thêm
Bản thu im lặng.

## B61294 · Đóng vai hội thoại

Với vai trò học viên, tôi cần đóng vai hội thoại để hoàn thành mục tiêu “Gia sư AI”.

Yêu cầu kỹ thuật
Giữ mục tiêu trong số lượt giới hạn.

Tiêu chí nghiệm thu
Kết thúc có từ mới và câu cần luyện.

Ca cần kiểm tra thêm
Đổi chủ đề giữa cuộc hội thoại.

## B61296 · Kiểm soát ngân sách

Với vai trò học viên, tôi cần kiểm soát ngân sách để hoàn thành mục tiêu “Gia sư AI”.

Yêu cầu kỹ thuật
Đặt trước hạn mức theo tài khoản trước gọi.

Tiêu chí nghiệm thu
Vượt trần không gọi model, lỗi hoàn hạn mức.

Ca cần kiểm tra thêm
Hai yêu cầu dùng lượt cuối.

# Trợ lý biên tập AI · B61298

V8 · admin · apps/admin/src/features · POST /studio/suggestions · Suggestion, Approval

Phụ thuộc B61271, B61289

## B61299 · Lập đề cương

Với vai trò biên tập viên, tôi cần lập đề cương để hoàn thành mục tiêu “Trợ lý biên tập AI”.

Yêu cầu kỹ thuật
Đề xuất chủ đề từ mục tiêu CEFR và thời lượng.

Tiêu chí nghiệm thu
Gắn nhãn nội dung máy tạo.

Ca cần kiểm tra thêm
Trùng đề tài đã có.

## B61301 · Viết nháp hội thoại

Với vai trò biên tập viên, tôi cần viết nháp hội thoại để hoàn thành mục tiêu “Trợ lý biên tập AI”.

Yêu cầu kỹ thuật
Tạo lượt thoại và bản dịch theo vai.

Tiêu chí nghiệm thu
Kết quả luôn ở nháp, có thể chỉnh từng dòng.

Ca cần kiểm tra thêm
Đầu ra thiếu vai.

## B61303 · Gợi ý từ loại và IPA

Với vai trò biên tập viên, tôi cần gợi ý từ loại và ipa để hoàn thành mục tiêu “Trợ lý biên tập AI”.

Yêu cầu kỹ thuật
Gắn nguồn và mức tin cậy theo ngữ cảnh.

Tiêu chí nghiệm thu
Người duyệt xác nhận trước khi dùng.

Ca cần kiểm tra thêm
Từ đồng hình khác âm.

## B61305 · Kiểm soát chi phí sản xuất

Với vai trò biên tập viên, tôi cần kiểm soát chi phí sản xuất để hoàn thành mục tiêu “Trợ lý biên tập AI”.

Yêu cầu kỹ thuật
Tách ngân sách studio khỏi AI học viên.

Tiêu chí nghiệm thu
Hiện báo cáo theo tập và lần thử.

Ca cần kiểm tra thêm
Tái tạo cùng đoạn nhiều lần.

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

# Vòng đời gói học · B61316

V9 · billing · apps/api/src/modules/billing · POST /subscriptions · Subscription, Entitlement

Phụ thuộc B61307

## B61317 · Dùng thử

Với vai trò học viên, tôi cần dùng thử để hoàn thành mục tiêu “Vòng đời gói học”.

Yêu cầu kỹ thuật
Cấp kỳ thử theo điều kiện tài khoản.

Tiêu chí nghiệm thu
Hiện rõ ngày kết thúc và chi phí tiếp theo.

Ca cần kiểm tra thêm
Đăng ký thử lần hai.

## B61319 · Gia hạn tự nguyện

Với vai trò học viên, tôi cần gia hạn tự nguyện để hoàn thành mục tiêu “Vòng đời gói học”.

Yêu cầu kỹ thuật
Chỉ kích hoạt khi đã có đồng ý.

Tiêu chí nghiệm thu
Gửi thông báo trước kỳ hạn và lưu bằng chứng.

Ca cần kiểm tra thêm
Thanh toán thất bại.

## B61321 · Hủy và đổi gói

Với vai trò học viên, tôi cần hủy và đổi gói để hoàn thành mục tiêu “Vòng đời gói học”.

Yêu cầu kỹ thuật
Hiện ngày hiệu lực và quyền còn lại.

Tiêu chí nghiệm thu
Không thu thêm sau khi hủy gia hạn.

Ca cần kiểm tra thêm
Hạ gói giữa kỳ.

## B61323 · Mã giảm giá

Với vai trò học viên, tôi cần mã giảm giá để hoàn thành mục tiêu “Vòng đời gói học”.

Yêu cầu kỹ thuật
Kiểm tra thời hạn, phạm vi và số lượt.

Tiêu chí nghiệm thu
Không dùng vượt trần khi nhiều đơn đồng thời.

Ca cần kiểm tra thêm
Mã hết hạn lúc thanh toán.

# Học theo nhóm · B61325

V10 · backend · apps/api/src/modules · POST /groups · Group, Membership

Phụ thuộc B61226

## B61326 · Tạo nhóm riêng

Với vai trò học viên, tôi cần tạo nhóm riêng để hoàn thành mục tiêu “Học theo nhóm”.

Yêu cầu kỹ thuật
Quản lý lời mời có thời hạn.

Tiêu chí nghiệm thu
Chỉ thành viên thấy danh sách.

Ca cần kiểm tra thêm
Mời bằng mã hết hạn.

## B61328 · Thử thách chung

Với vai trò học viên, tôi cần thử thách chung để hoàn thành mục tiêu “Học theo nhóm”.

Yêu cầu kỹ thuật
Chọn mốc và kỹ năng theo tuần.

Tiêu chí nghiệm thu
Chỉ tính hoạt động trong kỳ.

Ca cần kiểm tra thêm
Thành viên tham gia trễ.

## B61330 · Giới thiệu bạn bè

Với vai trò học viên, tôi cần giới thiệu bạn bè để hoàn thành mục tiêu “Học theo nhóm”.

Yêu cầu kỹ thuật
Chỉ thưởng sau mốc hợp lệ.

Tiêu chí nghiệm thu
Chặn tự giới thiệu và ghi nguồn thưởng.

Ca cần kiểm tra thêm
Một người dùng hai mã.

## B61332 · Báo cáo vi phạm

Với vai trò học viên, tôi cần báo cáo vi phạm để hoàn thành mục tiêu “Học theo nhóm”.

Yêu cầu kỹ thuật
Gửi báo cáo và giới hạn hiển thị.

Tiêu chí nghiệm thu
Chỉ người kiểm duyệt thấy danh tính người báo.

Ca cần kiểm tra thêm
Người bị báo cáo xem trực tiếp.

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

# Ứng dụng di động và PWA · B61352

V12 · frontend · apps/web/src/features · GET /offline/bundles · Device, OfflineManifest

Phụ thuộc B61010, B61343

## B61353 · Cài PWA

Với vai trò học viên, tôi cần cài pwa để hoàn thành mục tiêu “Ứng dụng di động và PWA”.

Yêu cầu kỹ thuật
Cấu hình manifest và trang dự phòng.

Tiêu chí nghiệm thu
Mở được bài đã chọn khi offline.

Ca cần kiểm tra thêm
Khởi động lại trình duyệt.

## B61355 · Tải gói học

Với vai trò học viên, tôi cần tải gói học để hoàn thành mục tiêu “Ứng dụng di động và PWA”.

Yêu cầu kỹ thuật
Kiểm tra checksum và dung lượng khả dụng.

Tiêu chí nghiệm thu
Bản lỗi không ghi đè gói trước.

Ca cần kiểm tra thêm
Mất mạng khi đang tải.

## B61357 · Đồng bộ lượt học

Với vai trò học viên, tôi cần đồng bộ lượt học để hoàn thành mục tiêu “Ứng dụng di động và PWA”.

Yêu cầu kỹ thuật
Gắn ID ổn định và edition khi gửi lại.

Tiêu chí nghiệm thu
Không nhân đôi tiến độ trên hai máy.

Ca cần kiểm tra thêm
Bản bài đã được sửa trên server.

## B61359 · Kiểm tra khả năng tiếp cận

Với vai trò học viên, tôi cần kiểm tra khả năng tiếp cận để hoàn thành mục tiêu “Ứng dụng di động và PWA”.

Yêu cầu kỹ thuật
Thử 390px, trình đọc màn hình và bàn phím.

Tiêu chí nghiệm thu
Hoàn thành một bài không cần chuột.

Ca cần kiểm tra thêm
Cỡ chữ tăng gấp đôi.

# Nhận diện Zinlingo và giao diện dùng chung · B61361

V6.2 · frontend · apps/web/src/features · UI · Không đổi

Phụ thuộc B61001

## B61362 · Dùng cùng nhận diện trên Web và Studio

Với vai trò nhà thiết kế, tôi cần dùng cùng nhận diện trên web và studio để hoàn thành mục tiêu “Nhận diện Zinlingo và giao diện dùng chung”.

Yêu cầu kỹ thuật
Dùng SVG của Logo trong gói UI.

Tiêu chí nghiệm thu
Tên Zinlingo đọc được và biểu tượng không lặp lời đọc.

Ca cần kiểm tra thêm
Tắt tải ảnh ngoài.

## B61364 · Chuẩn hóa thẻ và tiêu đề

Với vai trò nhà thiết kế, tôi cần chuẩn hóa thẻ và tiêu đề để hoàn thành mục tiêu “Nhận diện Zinlingo và giao diện dùng chung”.

Yêu cầu kỹ thuật
Áp dụng token display, surface-radius và space-section.

Tiêu chí nghiệm thu
Thẻ có cùng bo góc ở trang chủ và trang cá nhân.

Ca cần kiểm tra thêm
Phóng to 200%.

## B61366 · Kiểm tra ba chế độ màu

Với vai trò nhà thiết kế, tôi cần kiểm tra ba chế độ màu để hoàn thành mục tiêu “Nhận diện Zinlingo và giao diện dùng chung”.

Yêu cầu kỹ thuật
So sánh light, dark và system.

Tiêu chí nghiệm thu
Chữ trên nền mint và hộp thoại đều dễ đọc.

Ca cần kiểm tra thêm
Đổi giao diện khi đang làm bài.

## B61368 · Điều hướng bằng bàn phím

Với vai trò nhà thiết kế, tôi cần điều hướng bằng bàn phím để hoàn thành mục tiêu “Nhận diện Zinlingo và giao diện dùng chung”.

Yêu cầu kỹ thuật
Kiểm tra focus-visible và thứ tự Tab.

Tiêu chí nghiệm thu
Dùng được nút chính và đóng hộp thoại bằng Escape.

Ca cần kiểm tra thêm
Chuyển ngôn ngữ giữa phiên.

# Khám phá Zinlingo trước đăng ký · B61370

V6.2 · frontend · apps/web/src/features · GET academy và POST academy/placement · Không đổi

Phụ thuộc B61361

## B61371 · Học thử ngay trên trang chủ

Với vai trò khách truy cập, tôi cần học thử ngay trên trang chủ để hoàn thành mục tiêu “Khám phá Zinlingo trước đăng ký”.

Yêu cầu kỹ thuật
Mở phiên thẻ từ từ nút chính.

Tiêu chí nghiệm thu
Lật và tự đánh giá thẻ đầu tiên được.

Ca cần kiểm tra thêm
Kho từ tạm mất kết nối.

## B61373 · Thử sức với sáu câu

Với vai trò khách truy cập, tôi cần thử sức với sáu câu để hoàn thành mục tiêu “Khám phá Zinlingo trước đăng ký”.

Yêu cầu kỹ thuật
Gửi câu trả lời theo thứ tự và hiển thị gợi ý trình độ.

Tiêu chí nghiệm thu
Kết quả hiện số đúng và cấp độ kèm lưu ý.

Ca cần kiểm tra thêm
Nhấn liên tiếp ở câu cuối.

## B61375 · Khám phá nội dung

Với vai trò khách truy cập, tôi cần khám phá nội dung để hoàn thành mục tiêu “Khám phá Zinlingo trước đăng ký”.

Yêu cầu kỹ thuật
Liên kết khóa học, podcast và gói học.

Tiêu chí nghiệm thu
Mỗi nút mở đúng trang và về đầu trang.

Ca cần kiểm tra thêm
Quay về sau khi chọn chủ đề.

## B61377 · Đọc hướng dẫn và đăng ký

Với vai trò khách truy cập, tôi cần đọc hướng dẫn và đăng ký để hoàn thành mục tiêu “Khám phá Zinlingo trước đăng ký”.

Yêu cầu kỹ thuật
Dùng details và biểu mẫu tạo tài khoản.

Tiêu chí nghiệm thu
Có giải thích về lưu tiến độ và mở được đăng ký.

Ca cần kiểm tra thêm
Tên đăng nhập trùng.

# Theo dõi và tiếp tục học · B61379

V6.2 · frontend · apps/web/src/features · GET academy/me · RecordBook

Phụ thuộc B61361

## B61380 · Tiếp tục đúng bài đang học

Với vai trò học viên, tôi cần tiếp tục đúng bài đang học để hoàn thành mục tiêu “Theo dõi và tiếp tục học”.

Yêu cầu kỹ thuật
Ưu tiên lượt chưa hoàn tất có trong danh mục.

Tiêu chí nghiệm thu
Mở lại đúng bước và bản nội dung đã lưu.

Ca cần kiểm tra thêm
Xuất bản bản mới sau bước một.

## B61382 · Đếm bài hoàn tất

Với vai trò học viên, tôi cần đếm bài hoàn tất để hoàn thành mục tiêu “Theo dõi và tiếp tục học”.

Yêu cầu kỹ thuật
Lấy số bước lớn nhất theo mã bài hiện có.

Tiêu chí nghiệm thu
Học lại không tăng tổng số bài đã hoàn thành.

Ca cần kiểm tra thêm
Danh mục trống.

## B61384 · Xem mục tiêu và lịch sử tuần

Với vai trò học viên, tôi cần xem mục tiêu và lịch sử tuần để hoàn thành mục tiêu “Theo dõi và tiếp tục học”.

Yêu cầu kỹ thuật
Đối chiếu số thẻ từng ngày với hồ sơ.

Tiêu chí nghiệm thu
Biểu đồ đủ bảy ngày kể cả ngày trống.

Ca cần kiểm tra thêm
Chuyển ngày tại UTC+7.

## B61386 · Ôn thẻ đến hạn

Với vai trò học viên, tôi cần ôn thẻ đến hạn để hoàn thành mục tiêu “Theo dõi và tiếp tục học”.

Yêu cầu kỹ thuật
Đặt thẻ đến hạn trước thẻ mới.

Tiêu chí nghiệm thu
Số thẻ khớp dữ liệu người học và có thể mở phiên luyện.

Ca cần kiểm tra thêm
Chưa có thẻ nào đến hạn.

# Nghiệm thu V6.2 · B61388

V6.2 · qa · tests/integration · Web và API · Dữ liệu thử

Phụ thuộc B61379, B61370

## B61389 · Kiểm thử màn hình nhỏ

Với vai trò kiểm thử viên, tôi cần kiểm thử màn hình nhỏ để hoàn thành mục tiêu “Nghiệm thu V6.2”.

Yêu cầu kỹ thuật
Đo chiều rộng nội dung ở 390 và 1366 px.

Tiêu chí nghiệm thu
Không cuộn ngang khi đổi ngôn ngữ.

Ca cần kiểm tra thêm
Tên tài khoản dài.

## B61391 · Kiểm thử phân tách phiên

Với vai trò kiểm thử viên, tôi cần kiểm thử phân tách phiên để hoàn thành mục tiêu “Nghiệm thu V6.2”.

Yêu cầu kỹ thuật
Đăng xuất rồi vào bằng tài khoản thứ hai.

Tiêu chí nghiệm thu
Không hiển thị tiến độ người trước.

Ca cần kiểm tra thêm
Tải lại trong lúc chuyển phiên.

## B61393 · Kiểm thử phục hồi lỗi

Với vai trò kiểm thử viên, tôi cần kiểm thử phục hồi lỗi để hoàn thành mục tiêu “Nghiệm thu V6.2”.

Yêu cầu kỹ thuật
Giả lập lỗi truy vấn hồ sơ.

Tiêu chí nghiệm thu
Hiện thông báo và có thể tải lại.

Ca cần kiểm tra thêm
API trả lỗi khi vừa hết phiên.

## B61395 · Kiểm tra tệp nhập Jira

Với vai trò kiểm thử viên, tôi cần kiểm tra tệp nhập jira để hoàn thành mục tiêu “Nghiệm thu V6.2”.

Yêu cầu kỹ thuật
So sánh bản đầy đủ và sáu lô theo ID.

Tiêu chí nghiệm thu
396 ID duy nhất và lô cuối đủ 36 dòng dữ liệu.

Ca cần kiểm tra thêm
Phát hiện Parent bị thiếu.
