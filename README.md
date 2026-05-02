# Xinh Spa Landing Page

Dự án Landing Page dành cho khách hàng của Xinh Spa, được xây dựng với mục tiêu quảng bá các dịch vụ cốt lõi (Trị mụn, Phun xăm, Chăm sóc da) và tích hợp tính năng chẩn đoán da bằng AI.

## 🚀 Công nghệ sử dụng
- **Framework:** React + Vite (TypeScript)
- **Styling:** Tailwind CSS v4 + Framer Motion (Animations)
- **Database / Backend:** Supabase
- **Icons:** Lucide React
- **Deployment:** Vercel, Docker

---

## 📚 Tài liệu Hướng Dẫn

Đội ngũ phát triển đã chia tài liệu thành 2 phần tác bạch riêng biệt để dễ dàng theo dõi mục đích sử dụng. Bạn vui lòng truy cập vào các file dưới đây để xem hướng dẫn chi tiết:

1. 💻 **[Hướng dẫn chạy môi trường Local (Dev)](./README-LOCAL.md)**: Cách chạy code lúc lập trình, dùng Node.js thường hoặc Docker Dev (có tính năng hot-reload, port 5174).
2. 🌍 **[Hướng dẫn Build & Deploy Production](./README-PRODUCTION.md)**: Cách đóng gói ứng dụng phát hành qua Vercel hoặc Docker NGINX siêu tốc (port 8081).

---

## 📁 Cấu trúc thư mục dự án
- `src/App.tsx`: Nơi chứa toàn bộ layout giao diện Landing Page hiện tại.
- `src/index.css`: Thiết lập TailwindCSS và Font chữ (Be Vietnam Pro).
- `src/supabase.ts`: Khởi tạo và thiết lập Client kết nối trực tiếp vào Supabase Database.
- `docker/`: Chứa toàn bộ các cấu trúc kiến trúc ảo hóa Docker (Bao gồm file `Dockerfile.dev`, `Dockerfile.prod`, `nginx.conf` và các tệp Compose của từng môi trường).
- `vercel.json`: Tùy chỉnh quy tắc Router dành riêng khi deploy trên Vercel.
- `.env.example`: Chứa các mẫu biến số môi trường bắt buộc phải có để hệ thống vận hành.
