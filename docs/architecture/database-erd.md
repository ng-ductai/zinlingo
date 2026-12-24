# Lược đồ PostgreSQL V6.1

```mermaid
erDiagram
 Content ||--o{ Edition : publishes
 Content ||--o{ ContentEvent : records
 Edition ||--o{ LessonRun : grades
 User ||--o{ LessonRun : attempts
 User ||--o| LearnerProfile : preferences
 User ||--o{ Session : opens
```

| Bảng | Khóa và dữ liệu | Bất biến |
|---|---|---|
| Content | key PK, level, draft JSONB, version, stage, changed | Mã và mức cố định. version tăng sau mỗi thao tác |
| Edition | id PK, key FK, version, data JSONB, active, published | Unique (key, version). Chỉ một active theo chỉ mục một phần |
| ContentEvent | id PK, key FK, actor, action, version, at | actor là mã người thao tác lưu lịch sử, không có cookie |
| LessonRun | id PK, userId FK, lesson, editionId FK, answers | Giữ chỉ mục một lượt dở theo user và bài |
| LearnerProfile | userId PK, level, goal, minutes, name | Dùng lại V6 |

Dữ liệu mỗi phiên bản bao gồm tiêu đề EN/VI, cụm từ, hai lựa chọn và đáp án, câu khuyết, nguồn, cờ Media, ID video và mảng segments gồm ms, speaker, en, vi. API đọc chuyển thành hai cấu trúc công khai khác nhau. Lịch sử giữ ID bất biến. Khi gỡ, chỉ cờ active thay đổi. Không xóa edition có tham chiếu.

## Đích mở rộng từ 7.0

```mermaid
erDiagram
 Course ||--o{ Unit : contains
 Unit ||--o{ UnitItem : orders
 Content ||--o{ UnitItem : appears
 Edition ||--o{ Sentence : freezes
 Sentence ||--o{ Token : annotates
 Sentence ||--o{ Translation : localizes
 Sentence ||--o{ AnswerVariant : accepts
 Edition ||--o{ AssetUse : links
 Asset ||--o{ AssetUse : supplies
 Series ||--o{ Episode : groups
 Episode ||--o{ Clip : cuts
 Edition ||--o{ Episode : feeds
 Clip ||--o{ RenderJob : renders
 RenderJob ||--o{ Publication : distributes
```

Tách dần bằng migration bổ sung và đối chiếu số đoạn trước khi chuyển đường đọc. Khóa duy nhất đề xuất gồm (edition, position), (sentence, locale), (asset, edition, role), (edition, template, aspect) và (render, channel, account). Không sửa lịch sử khi thêm khóa. Khi tách dịch vụ, chuyển sự kiện đã commit qua outbox có khóa chống trùng.
