# 🛠 Hướng dẫn thiết lập & Chạy dự án (Local Development)

Tài liệu này hướng dẫn cách khởi chạy dự án Xinh Spa Landing Page trên môi trường máy tính cá nhân để lập trình, thiết kế và phát triển.

## Yêu cầu môi trường
- Node.js (phiên bản 20 trở lên)
- npm hoặc yarn
- Docker và Docker Compose (nếu muốn chạy bằng Docker)

---

## 1. Thiết lập biến môi trường (.env)
Tạo file `.env` (hoặc copy từ `.env.example` thành `.env`) tại thư mục gốc của dự án và nhập cấu hình kết nối Database Supabase (tương tự như dự án quản lý chính).
```env
VITE_SUPABASE_URL="https://mwufognmmvjowuuwqicz.supabase.co"
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY="sb_publishable_HJfH001NihMc4jwir-MmbA_8uc-hIPu"
```

---

## 2. Cách chạy bằng Node.js thuần (Khuyên dùng khi code)
Sử dụng cách này nếu bạn muốn chạy dự án nhẹ nhất và debug trực tiếp nhanh chóng thông qua IDE (VSCode, Cursor).

1. Cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```
2. Chạy server phát triển (Vite):
   ```bash
   npm run dev
   ```
Dự án sẽ khởi chạy tại: `http://localhost:5173`
*(Ghi chú: Tính năng hot-reload hoạt động tự động khi bạn nhấn lưu code).*

---

## 3. Cách chạy bằng Docker Compose (Đồng bộ với hệ thống Spa)
Nếu bạn không muốn cài Node.js trực tiếp lên máy thật hoặc muốn có môi trường ảo hóa sạch sẽ chuẩn chỉ (giống với `Spa-Management-System`).

Chỉ cần chạy lệnh sau:
```bash
docker-compose -f docker/docker-compose.local.yml up --build
```
Dự án sẽ được đóng gói bằng `Dockerfile.dev` và khởi chạy tại: `http://localhost:5174` (sử dụng port khác để không bị xung đột).
*(Ghi chú: Thư mục gốc đã được mount vào trong Docker, nên bạn sửa code ở ngoài thì Docker cũng sẽ hot-reload cập nhật tức thì).*

Để dừng dịch vụ Docker:
Nhấn `Ctrl+C` tại terminal đang chạy, hoặc mở terminal khác gõ:
```bash
docker-compose -f docker/docker-compose.local.yml down
```
