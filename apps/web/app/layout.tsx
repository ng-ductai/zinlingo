import './globals.css';
import type { ReactNode } from 'react';
export const metadata = {
  title: 'Zinlingo Learn · Học tự nhiên. Nói tự tin.',
  description: 'Học tiếng Anh cùng Zinlingo mỗi ngày với thẻ từ, luyện nghe và hội thoại.',
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&amp;display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
