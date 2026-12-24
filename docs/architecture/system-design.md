# Kiến trúc V6.1

```mermaid
flowchart TD
 A["Admin · Vite"] --> S["NestJS Studio"]
 S --> D["PostgreSQL · Content, Edition, ContentEvent"]
 D --> L["Academy · danh mục và chấm bài"]
 D --> M["Media · lời thoại song ngữ"]
 L --> W["Web · Next.js"]
 M --> W
 W --> R["Nộp câu với mã phiên bản"]
 R --> L
 L --> P["LessonRun và Day"]
```

Dùng lớp API client chung, guard phiên và vai trò, Zod kiểm tra dữ liệu và Prisma transaction. Không có khóa nhà cung cấp trong trình duyệt. Worker hiện xử lý export từ vựng. Video tương lai cần hàng đợi riêng, kho tệp đã kiểm duyệt và xác nhận đích trước khi phát hành. Xem [quyết định](../adr/006-shared-content.md) và [ERD](database-erd.md).
