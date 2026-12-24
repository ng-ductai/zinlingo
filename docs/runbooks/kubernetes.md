# V6.1 · Triển khai thử nghiệm

## Chuẩn bị

Kubernetes 1.25+, Helm 3, kubectl, Docker. Chart triển khai 4 workload ứng dụng. Cần PostgreSQL, Redis, MinIO hoặc S3 tương thích do bạn quản lý riêng. Không công khai Redis, DB, metrics hoặc endpoint worker. Production cần ingress controller, DNS, TLS, Metrics Server và quyền kéo image. Argo CD là tùy chọn.

1. Build 4 image bằng `sh scripts/images.sh`. Mặc định local/lingo-{api,worker,web,admin}:dev. Nạp vào cluster local nếu node không dùng cùng Docker. Ví dụ kind:

```sh
kind load docker-image local/lingo-api:dev local/lingo-worker:dev local/lingo-web:dev local/lingo-admin:dev
kubectl create namespace lingo
```

Với GHCR, chạy workflow Build release images thủ công từ main sau khi CI đạt. Lấy SHA đầy đủ làm tag. Các image ví dụ 6.1.0 chưa được xuất bản. Với registry riêng cần cấu hình imagePullSecrets trên service account của namespace.

2. Chuẩn bị Secret bằng công cụ quản lý bí mật. Nếu dùng tệp, tạo tệp riêng ngoài repo, quyền 0600, mỗi dòng KEY=value. Không dùng trực tiếp .env Docker Compose vì hostname nội bộ khác.

| Secret | Khóa |
| --- | --- |
| lingo-api-env | DATABASE_URL, JWT_SECRET ít nhất 32 ký tự, REDIS_HOST |
| lingo-worker-env | DATABASE_URL, REDIS_HOST, S3_HOST, MINIO_ROOT_USER, MINIO_ROOT_PASSWORD |
| lingo-bootstrap-env | DATABASE_URL, ADMIN_PASSWORD từ 12 ký tự, chỉ cần khi tạo mới |

Tên MINIO_ROOT_USER và MINIO_ROOT_PASSWORD tương thích V2. Dùng tài khoản storage giới hạn quyền bucket lingo. Redis hỗ trợ REDIS_PASSWORD, REDIS_TLS=true và REDIS_PORT. Storage hỗ trợ S3_TLS=true và S3_PORT. Nếu bật OTLP đặt otlpEndpoint của chart trỏ tới Collector HTTP. Cấu hình LOG_ENDPOINT trong secret để gửi log tới Alloy, nếu không chỉ stdout.

```sh
kubectl -n lingo create secret generic lingo-api-env --from-env-file="$HOME/.lingo/api.env"
kubectl -n lingo create secret generic lingo-worker-env --from-env-file="$HOME/.lingo/worker.env"
kubectl -n lingo create secret generic lingo-bootstrap-env --from-env-file="$HOME/.lingo/bootstrap.env"
```

3. Chỉ với DB thử nghiệm mới, tạo schema bằng Job một lần. Với DB đang có dữ liệu, sao lưu và chạy migration đã kiểm duyệt trước rollout, không dùng db push. Cần bổ sung Attempt.requestId, unique ghép userId và requestId, Outbox, ConsumedEvent, Activity. Chưa có backfill thống kê của V2.

```sh
sed 's|ghcr.io/ng-ductai/lingo-api:6.1.0|local/lingo-api:dev|' infrastructure/kubernetes/bootstrap.yaml | kubectl -n lingo apply -f -
kubectl -n lingo wait --for=condition=complete job/lingo-bootstrap-v61 --timeout=3m
```

## Kiểm tra và cài chart

```sh
sh scripts/check-chart.sh
chart=infrastructure/helm/lingo
helm upgrade --install lingo "$chart" -n lingo -f "$chart/values-dev.yaml" --atomic --timeout 5m
helm test lingo -n lingo --logs
kubectl -n lingo get deployments,services,pods
kubectl -n lingo port-forward svc/lingo-api 4000:4000
```

Kiểm tra http://localhost:4000/ready và /api/v1/words. Bản dev mặc định chỉ ClusterIP, port-forward trực tiếp web/admin không định tuyến API. Để dùng giao diện đầy đủ cần Ingress hai host, đường /api tới API cùng host, / tới frontend tương ứng. Đặt origins gồm hai origin chính xác, không có khoảng trắng. Dùng TLS để Web Crypto hoạt động.

File values-prod.yaml bật Ingress, HPA và PDB. Ví dụ trước khi triển khai thật, sửa host, TLS secret và tag trong bản values riêng, sau đó chạy:

```sh
helm template lingo "$chart" -f "$chart/values-prod.yaml" -f "$HOME/.lingo/production.yaml" | kubectl -n lingo apply --dry-run=server -f -
```

Nếu dùng Argo CD, cấu hình giá trị thực và revision trong infrastructure/argocd/application.yaml. Mẫu không tự sync. Không để Helm CLI và Argo CD đồng thời quản lý cùng release.

## Rollback

Xem `helm history lingo -n lingo`, chọn revision đã kiểm tra rồi dùng `helm rollback lingo REVISION -n lingo --wait`. Khi dùng GitOps, revert commit cấu hình rồi sync. Rollback workload không hoàn tác schema hoặc dữ liệu. Giữ migration tương thích ngược và sao lưu trước khi nâng cấp.
