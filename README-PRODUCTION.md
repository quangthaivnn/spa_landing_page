# 📦 Hướng dẫn Build & Deploy dự án (Production)

Tài liệu này hướng dẫn cách đóng gói và triển khai (deploy) dự án Landing Page ra môi trường thực tế để khách hàng có thể truy cập qua Internet.

## Điều kiện kiên quyết
Bạn phải chắc chắn cấu hình Supabase đã được điền chính xác vào biến môi trường trước khi build/deploy.

---

## Phương án 1: Triển khai thông qua Vercel (Tối ưu nhất cho Landing Page)
Do bản chất đây là React Single Page Application (SPA), Vercel là nền tảng tốt nhất để host. Dự án đã được cấu hình sẵn file `vercel.json` phục vụ việc routing nội bộ mà không bị lỗi 404.

**Các bước thực hiện:**
1. Đẩy mã nguồn (Push) lên GitHub hoặc GitLab của bạn.
2. Truy cập [Vercel](https://vercel.com), thêm Project mới và trỏ vào Repository vừa push.
3. Trong phần **Environment Variables** trên giao diện Vercel, hãy thêm các cặp biến sau (giống trong file `.env`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
4. Bấm **Deploy**. Vercel sẽ tự động chạy lệnh `npm run build` và public trang web lên Internet.

---

## Phương án 2: Triển khai bằng Docker (Production NGINX)
Sử dụng cách này nếu bạn host web trên VPS riêng (EC2 AWS, DigitalOcean...) hoặc muốn kiểm tra (test) phiên bản Production chuẩn Nginx ngay trên máy Local của bạn trước khi đưa lên mạng.

Lệnh này sẽ sử dụng `Dockerfile.prod` chia ra làm 2 luồng: Luồng 1 build ra tĩnh, Luồng 2 nạp code vào webserver NGINX siêu nhẹ:
```bash
docker-compose -f docker/docker-compose.prod.yml up -d --build
```
- Phục vụ web tại địa chỉ: `http://localhost:8081` (hoặc thay bằng IP VPS của bạn kèm cổng 8081).
- Chạy nền (daemon) không chiếm dụng terminal nhờ cờ `-d`.

Để dừng chạy container:
```bash
docker-compose -f docker/docker-compose.prod.yml down
```

---

## Phương án 3: Build thủ công ra thư mục `dist`
Nếu bạn định host trên các nền tảng cũ (cPanel, Shared Hosting FTP) hoặc Cloudflare Pages.
```bash
npm install
npm run build
```
Lệnh trên sẽ tạo ra thư mục `dist` chứa các file tĩnh (html, js, css). Bạn chỉ cần upload toàn bộ file trong thư mục `dist` này lên Hosting là web sẽ hoạt động.
*(Mẹo: Bạn có thể chạy lệnh `npm run preview` để xem thử kết quả thư mục dist chạy lên như thế nào ở máy tính cá nhân).*
