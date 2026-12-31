# Zinlingo

[Hướng dẫn agent v6.14](docs/agents.md) · [Trạng thái mã nguồn](docs/project/status.md) · Launcher bên dưới dành riêng cho v6.16.0.
**Học tự nhiên. Nói tự tin.** · Learn naturally. Speak confidently.

[Dashboard tiến độ và kiểm tra staging](docs/runbooks/staging.md) · [Tệp mẫu để thử dashboard](docs/runbooks/progress.example.json)

## Chạy Zinlingo v6.16.0 trên Windows và macOS

Cài [Docker Desktop](https://www.docker.com/products/docker-desktop/) và chọn Linux containers. Dừng bản cũ trước vì các cổng dùng chung. Lần đầu cần Internet để tải [bản mã nguồn cố định](https://github.com/ng-ductai/zinlingo/commit/807181ecffd5d75e3731c9747e9d6a66305d190e) và build Docker. Không cần Git hay Node.js trên máy.

- **Windows** · [Mở launcher](scripts/Zinlingo-6.16.0-Windows.cmd), chọn **Download raw file**, giữ đuôi `.cmd` và nhấp đúp. Thư mục dữ liệu cấu hình là `%LOCALAPPDATA%\Zinlingo\6.16.0`.
- **macOS** · [Mở launcher](scripts/Zinlingo-6.16.0-macOS.command), chọn **Download raw file**. Nếu tải qua trình duyệt, trong Terminal chạy `chmod +x "$HOME/Downloads/Zinlingo-6.16.0-macOS.command"` một lần. Sau đó nhấp đúp trong Finder. Thư mục cấu hình là `~/Library/Application Support/Zinlingo/6.16.0`. Nếu macOS chặn tệp, kiểm tra nguồn trước khi cấp phép theo cài đặt của máy.

Cả hai launcher mở [Developer Portal](http://dev.zinlingo.localhost) khi ứng dụng sẵn sàng. Dùng tài khoản `admin` và giá trị `ADMIN_PASSWORD` trong file `.env` riêng của bản cài. Nhấn **Enter** để giữ ứng dụng chạy hoặc **S + Enter** để dừng. Nhấp đúp lại để khởi động. Project Compose `zinlingo6160` có dữ liệu riêng, không tự sao chép DB 6.13.0. Không chạy đồng thời hai phiên bản.

| Dịch vụ | Tên miền local | Cổng trực tiếp |
| --- | --- | --- |
| Portal | http://dev.zinlingo.localhost | http://127.0.0.1 |
| Learn, Media | http://learn.zinlingo.localhost hoặc http://zinlingo.localhost | http://localhost:3000 |
| Admin, Studio | http://admin.zinlingo.localhost | http://localhost:3001 |
| API | http://api.zinlingo.localhost/docs | http://localhost:4000/docs |
| Grafana | http://grafana.zinlingo.localhost | http://localhost:3002 |
| Prometheus và MinIO | Truy cập bằng cổng trực tiếp | http://localhost:9090 và http://localhost:9001 |

Portal cập nhật mỗi 15 giây. Kiểm tra Learn và Admin qua version.json, API và worker qua health/readiness, MinIO qua endpoint live và các dịch vụ giám sát qua endpoint riêng. Nếu trình duyệt không phân giải tên miền, dùng 127.0.0.1 để chuyển sang liên kết cổng trực tiếp. Cookie đăng nhập tách theo tên miền. OAuth và email thật cần cấu hình riêng. Xem [hướng dẫn danh tính](docs/project/identity-v6.12.md).

### Cổng dự phòng và vận hành

Nếu cổng 80 bận, chạy launcher từ thư mục tải xuống với biến `ZIN_PORT`. Ví dụ dùng 8080 rồi mở http://127.0.0.1:8080 hoặc http://dev.zinlingo.localhost:8080. Dùng cùng biến khi chạy lại.

```powershell
$env:ZIN_PORT="8080"
.\Zinlingo-6.16.0-Windows.cmd
```

```sh
ZIN_PORT=8080 ./Zinlingo-6.16.0-macOS.command
```

Để dừng sau khi đóng cửa sổ, mở Terminal hoặc PowerShell trong thư mục con `app` của bản cài rồi chạy:

```sh
docker compose -p zinlingo6160 --env-file ../.env -f compose.local.yaml -f compose.dev.yaml --profile monitoring stop
```

**Từ source checkout** có file .env đã chuẩn bị theo hướng dẫn bên dưới, chạy tại gốc repo:

```sh
docker compose -f compose.yaml -f compose.dev.yaml --profile monitoring up -d --build
docker compose -f compose.yaml -f compose.dev.yaml --profile monitoring ps -a
node tests/integration/local-portal.mjs
```

`compose.dev.yaml` chỉ dùng cho máy cá nhân. Bỏ file này nếu chỉ muốn các cổng cũ. Không đưa proxy local lên production. Danh sách host được phép nằm ở `infrastructure/local/edge.conf`, origin và cổng cấu hình trong Compose. Không dùng `down -v` nếu cần giữ dữ liệu.

## Bản cũ v6.13.0 trên máy cá nhân

Cả hai cách dưới đây dùng [cùng bản mã nguồn](https://github.com/ng-ductai/zinlingo/commit/ac7091ad3d566f77cd96be6b874ac11907843d6a) và bật cả giám sát. Lần đầu cần Internet để tải mã nguồn, image và các gói phụ thuộc. Cài [Docker Desktop](https://www.docker.com/products/docker-desktop/) trước khi bắt đầu.

### Windows

1. Chọn Linux containers trong Docker Desktop và đợi Docker sẵn sàng.
2. [Tải Zinlingo-6.13.0-Windows.cmd](https://raw.githubusercontent.com/ng-ductai/zinlingo/main/scripts/Zinlingo-6.13.0-Windows.cmd) hoặc [xem mã script](scripts/Zinlingo-6.13.0-Windows.cmd) rồi chọn **Download raw file**. Nếu trình duyệt hiển thị văn bản, nhấn **Ctrl+S**, chọn **All files** và giữ đuôi `.cmd`.
3. Nhấp đúp vào file. Không cần cài Git hay Node.js riêng. Khi API, Learn và Admin phản hồi, script tự mở [Learn](http://localhost:3000/).

Để xem mật khẩu, nhấn **Win+R**, nhập `%LOCALAPPDATA%\Zinlingo\6.13.0` rồi mở `.env` bằng Notepad. Mã nguồn nằm trong thư mục con `app`.

- **Giữ ứng dụng chạy** bằng cách nhấn Enter ở cuối quá trình. Để dừng ngay, nhập `S` rồi nhấn Enter.
- **Mở lại** bằng cách nhấp đúp vào chính file đã tải. Script dùng lại thư mục cũ và các volume của dự án `zinlingo613`.
- **Dừng sau khi đã đóng cửa sổ** bằng PowerShell với lệnh sau.

```powershell
Set-Location "$env:LOCALAPPDATA\Zinlingo\6.13.0\app"
docker compose -p zinlingo613 --env-file ..\.env -f compose.local.yaml --profile monitoring stop
```

### macOS

Mở Docker Desktop và đợi Docker sẵn sàng. Cần Git, Node.js 24 và Docker Compose v2. Nếu dùng Colima, khởi động Colima trước. Trong Terminal, chạy khối sau một lần để tạo bản cài riêng trong thư mục cá nhân.

```sh
(
  set -e
  git clone https://github.com/ng-ductai/zinlingo.git "$HOME/zinlingo-6.13.0"
  cd "$HOME/zinlingo-6.13.0"
  git checkout --detach ac7091ad3d566f77cd96be6b874ac11907843d6a
  node scripts/setup.mjs
  sed -i '' -E 's/^(IDENTITY_FROM|RESEND_API_KEY|GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET)=.*/\1=/' .env
  docker compose -p zinlingo613 --profile monitoring up -d --build
  docker compose -p zinlingo613 --profile monitoring ps -a
)
```

Mở [Learn](http://localhost:3000/) khi API sẵn sàng. Trong Finder, nhấn **⌘⇧G** và nhập `~/zinlingo-6.13.0`. Nhấn **⌘⇧.** để thấy file `.env`. Lệnh `sed` ở trên chỉ xóa giá trị ngẫu nhiên mà script khởi tạo điền vào bốn ô tích hợp tùy chọn trên bản cài mới.

**Dừng** mà vẫn giữ dữ liệu

```sh
cd "$HOME/zinlingo-6.13.0" && docker compose -p zinlingo613 --profile monitoring stop
```

**Mở lại** mà không cần clone hoặc tạo mật khẩu mới

```sh
cd "$HOME/zinlingo-6.13.0" && docker compose -p zinlingo613 --profile monitoring up -d
```

### Địa chỉ và tài khoản

Dùng `localhost` để khớp cấu hình đăng nhập. Giữ kín file `.env` và sao lưu trước khi chuyển máy. Không gửi nội dung file này khi báo lỗi. Thanh toán thật bị tắt. Để gửi email hoặc đăng nhập Google thật, xem [hướng dẫn cấu hình danh tính](docs/project/identity-v6.12.md).

| Địa chỉ | Chức năng |
| --- | --- |
| http://localhost:3000 | Học khách hoặc đăng ký tài khoản |
| http://localhost:3001 | Admin, tài khoản admin và ADMIN_PASSWORD trong .env |
| http://localhost:4000/docs | Swagger, xem thêm docs/architecture.md |
| http://localhost:4000/health | Kiểm tra API và kết nối PostgreSQL |
| http://localhost:9001 | MinIO, tài khoản lingo-storage và MINIO_ROOT_PASSWORD |
| http://localhost:3002 | Grafana khi bật monitoring, admin và GRAFANA_PASSWORD |
| http://localhost:9090 | Prometheus khi bật monitoring |

### Khi chưa mở được web

- Nếu Docker báo cổng đã được dùng, kiểm tra `docker ps` và dừng bản Zinlingo cũ nếu có.
- Xem trạng thái bằng `docker ps -a --filter label=com.docker.compose.project=zinlingo613`. Container `init` kết thúc với mã 0 là bình thường. Nếu mã khác 0, xem log của `init` trong Docker Desktop trước khi chạy lại.
- Nếu mất file `.env` nhưng còn dữ liệu, khôi phục file ban đầu. Tránh dùng `down -v` vì lệnh này xóa volume dữ liệu.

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
- Docker Compose là cấu hình chạy thử cục bộ. Chưa có dịch máy, chấm phát âm AI, thanh toán thật hoặc tích hợp gửi cảnh báo ra bên ngoài.

## Quản lý sản phẩm

[PRD](docs/product/prd.md) · [Roadmap](docs/product/roadmap.md) · [Thiết kế](docs/architecture/system-design.md) · [Giá](docs/business/pricing.md) · [Nhập Jira](docs/jira/README.md)
