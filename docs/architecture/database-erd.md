# Quan hệ dữ liệu mục tiêu

```mermaid
erDiagram
 User ||--o{ Session : owns
 User ||--o| LearnerProfile : configures
 User ||--o{ LessonRun : studies
 Course ||--|{ Lesson : contains
 Lesson ||--o{ LessonRun : identifies
 User ||--o{ Attempt : practices
 User ||--o{ Subscription : holds
```
Course và Lesson là danh mục phiên bản trong mã. LessonRun tham chiếu bằng mã bài và lưu các câu trả lời theo thứ tự. Attempt cũ vẫn thuộc luyện từ độc lập. Không đổi nghĩa mã bài đã dùng.
