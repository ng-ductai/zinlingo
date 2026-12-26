# Zinlingo 6.2

**Học tự nhiên. Nói tự tin.** · Learn naturally. Speak confidently.

[Quy chuẩn thương hiệu](docs/brand.md) · Zinlingo Learn · Zinlingo Media · Zinlingo Studio

[Trang chủ và dashboard](docs/v6.2.md) · [Hệ thống thiết kế](docs/design-system.md)

[Hướng dẫn V6.1](docs/v6.1/README.md) · [Chạy CMS](docs/v6.1/operations.md) · [Jira 396 mục](docs/jira/README.md)

Learn, Media và Studio dùng chung phiên bản bài trong PostgreSQL. Mở Admin → Zinlingo Studio để tạo tập đầu tiên. Với DB V6, đọc hướng dẫn nâng cấp trước khi chạy.

Website tự học tiếng Anh với hai ứng dụng React, NestJS API, PostgreSQL và worker xuất dữ liệu. Kho mẫu có 40 từ thuộc 4 chủ đề. V5 kế thừa V4 (e30ed43). SQLite cũ không tự chuyển sang PostgreSQL.

## V6 · Giáo trình

[Hướng dẫn học và nâng cấp](docs/runbooks/academy.md) · [Backlog Jira](docs/jira/backlog.csv) · [Báo cáo kiểm thử](docs/jira/legacy/release-v6.md)

Sáu cấp A1–C2, 18 bài mẫu, 54 phần luyện tập. Đăng nhập để lưu tiến độ từng câu và học lại.

## V5 · Công cụ phát triển

[Xem hướng dẫn agent, MCP, Jira và benchmark](docs/agents.md). V5 giữ nguyên runtime và DB V4.

## V4 · Kiến trúc và vận hành

- [Cấu trúc V4](docs/project/status.md) và [hướng dẫn AI Agent](AGENTS.md)
- [Gói học, thanh toán mô phỏng và nâng cấp DB V3](docs/runbooks/billing.md). Mặc định tắt thanh toán. Đọc hướng dẫn trước khi chạy với dữ liệu cũ.
- [Quyết định kiến trúc và cách tách service](docs/adr/001-boundaries.md)
- [Triển khai Kubernetes bằng Helm, kiểm tra và rollback](docs/runbooks/kubernetes.md)
- Bốn image riêng cho web, admin, API và worker được build từ các target của cùng Dockerfile. Docker Compose vẫn hỗ trợ phát triển cục bộ.
- Client gọi /api/v1. Server giữ /api cũ. API và worker cung cấp /live, /ready. Worker xử lý sự kiện qua PostgreSQL outbox và BullMQ.
- Bật tracing cục bộ bằng `OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318 docker compose --profile monitoring up -d --build`. Xem Grafana → Explore → Tempo. Trace cục bộ mất khi tạo lại container.

## Bắt đầu trên Mac

Cần Node.js 24 và Docker Compose v2 trở lên với daemon đang chạy. Nếu dùng Colima, khởi động Colima trước. Lần đầu cần Internet để tải các image và gói npm. Từ thư mục chứa compose.yaml chạy:

```sh
node scripts/setup.mjs
docker compose up -d --build
docker compose ps -a
```

Chỉ chạy setup một lần. Tệp .env được tạo với quyền 0600 và không ghi đè tệp cũ. Không đưa .env vào Git hoặc chia sẻ. Container init tạo schema, seed và kết thúc với mã 0 là bình thường. Xem tiến trình bằng `docker compose logs -f init api`. Mở bằng localhost để khớp Origin.

| Địa chỉ | Chức năng |
| --- | --- |
| http://localhost:3000 | Học khách hoặc đăng ký tài khoản |
| http://localhost:3001 | Admin, tài khoản admin và ADMIN_PASSWORD trong .env |
| http://localhost:4000/docs | Swagger, xem thêm docs/architecture.md |
| http://localhost:4000/health | Kiểm tra API và kết nối PostgreSQL |
| http://localhost:9001 | MinIO, tài khoản lingo-storage và MINIO_ROOT_PASSWORD |
| http://localhost:3002 | Grafana khi bật monitoring, admin và GRAFANA_PASSWORD |
| http://localhost:9090 | Prometheus khi bật monitoring |

Bật giám sát bằng `docker compose --profile monitoring up -d --build`. Dừng toàn bộ bằng `docker compose --profile monitoring down`. Giữ các volume để dùng lại dữ liệu. Không thêm tùy chọn xóa volume khi còn dữ liệu cần giữ.

## Sử dụng

- Trang Hôm nay có mục tiêu 30 phút, 15 thẻ, chuỗi ngày, từ tự đổi mỗi 15–120 phút và thống kê 7 ngày. Một từ được tính một lần mỗi ngày theo UTC+7. Thời gian ước lượng theo lượt hoàn thành, tối đa 300 giây mỗi câu.
- Ôn thẻ tài khoản dùng ts-fsrs với 4 mức. Khách dùng khoảng ôn đơn giản và localStorage. Dữ liệu khách tách khỏi tài khoản, chưa có nhập dữ liệu cũ. Quiz 10 câu, nghe chép, tự đọc theo, tìm từ và lưu từ. Không chấm giọng nói.
- VI/EN đổi ngôn ngữ giao diện học. US/UK yêu cầu giọng đọc trình duyệt. Phiên âm mẫu là giọng Mỹ. Nghĩa từ và trang quản trị là tiếng Việt.
- Admin thêm, chỉnh sửa hoặc ẩn từ. Xuất JSON gửi job tới Redis. Worker ghi danh sách từ, không ghi thông tin người học, vào bucket lingo trong MinIO.
- Prometheus lấy chỉ số API, PostgreSQL và Redis. Grafana có dashboard Zinlingo. Log JSON ứng dụng gửi qua Alloy vào Loki theo cơ chế best effort. Khi không bật monitoring, log vẫn ra stdout. Alertmanager có receiver nội bộ, chưa gửi cảnh báo ra email hay Telegram.

## Phát triển và kiểm thử

```sh
node --test tests/unit/*.test.mjs
docker compose --profile monitoring config -q
```

Không cần cài dependencies cho hai bước này. Để phát triển trực tiếp cài pnpm 10.18.3 rồi chạy `pnpm install`, `pnpm check`, `pnpm build`. Cần cấu hình DATABASE_URL trỏ tới PostgreSQL khi dùng Prisma. Sau lần cài thành công, kiểm tra và commit pnpm-lock.yaml. Mở Storybook bằng `pnpm --filter @zinlingo/ui storybook`. Docker mặc định không mở cổng DB hoặc Redis ra máy chủ.

GitHub Actions chạy kiểm thử đơn vị, dựng Docker, kiểm tra HTTP, quyền, lưu tiến độ, xuất MinIO và chạy Playwright trên desktop và mobile. Chỉ chạy tests/integration/platform.mjs trên DB thử nghiệm riêng vì test tạo tài khoản, từ ẩn và bản xuất. Xem .github/workflows/test.yml.

## Tài liệu và giới hạn

- [Kiến trúc, API và checklist triển khai](docs/architecture.md)
- [Design system](docs/design-system.md)
- Docker Compose là cấu hình chạy thử cục bộ. Chưa có reset mật khẩu, dịch máy, chấm phát âm AI, thanh toán thật hoặc tích hợp gửi cảnh báo ra bên ngoài.
- Để tạo repo GitHub mới từ bản đã giải nén, khi GitHub CLI đã đăng nhập đúng ng-ductai, chạy `gh repo create ng-ductai/zinlingo --public` nếu repo chưa tồn tại, rồi `git push -u origin HEAD:main`. Không dùng force push. Nếu đã có repo chứa mã khác, đẩy nhánh riêng và mở pull request.

## Quản lý sản phẩm

[PRD](docs/product/prd.md) · [Roadmap](docs/product/roadmap.md) · [Thiết kế](docs/architecture/system-design.md) · [Giá](docs/business/pricing.md) · [Nhập Jira](docs/jira/README.md)
