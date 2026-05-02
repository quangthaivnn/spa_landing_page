# Hướng dẫn Triển khai & Migrate Database (Landing Page)

Tài liệu này hướng dẫn cách khởi tạo và cập nhật các bảng dữ liệu cho Landing Page (`landing_*`) trên cả môi trường Local và Production.

## 🚀 Nguyên tắc chung
- **Tính an toàn**: Các script migration và SQL đã được thiết kế để có thể chạy lại nhiều lần (**Idempotent**) mà không gây mất dữ liệu hoặc lỗi trùng lặp.
- **Tính đồng bộ**: Sử dụng chung cấu trúc với hệ thống quản lý Spa để đảm bảo sự nhất quán.

---

## 💻 1. Môi trường Local (Docker)

Sử dụng khi bạn đang phát triển dưới máy cá nhân và chạy database qua Docker.

### Điều kiện cần:
- Docker Desktop đang chạy.
- Container database (`spa-db-1`) đang hoạt động.

### Cách thực hiện:
Mở terminal (Git Bash) tại thư mục gốc của dự án `spa_landing_page` và chạy:
```bash
./scripts/run_migration_local.sh
```

---

## 🌍 2. Môi trường Production (Supabase Cloud)

Sử dụng khi bạn muốn cập nhật database thật trên Supabase.

### Điều kiện cần:
- Máy đã cài đặt `psql` (PostgreSQL Client) **HOẶC** Docker.
- Có chuỗi kết nối Database (URI) từ Supabase Dashboard.

### Cách thực hiện:
1. Lấy chuỗi kết nối URI tại: `Supabase Dashboard -> Project Settings -> Database -> Connection string -> tab Direct`.
2. Chạy lệnh (thay URL bằng chuỗi của bạn):
```bash
./scripts/run_migration_prod.sh "postgresql://postgres:[PASSWORD]@db.mwufognmmvjowuuwqicz.supabase.co:5432/postgres"
```

---

## 🛠 3. Xử lý sự cố thường gặp

### Lỗi "Permission denied"
Nếu terminal báo lỗi không có quyền chạy file `.sh`, hãy cấp quyền bằng lệnh:
```bash
chmod +x scripts/*.sh
```

### Lỗi không tìm thấy `psql` trên Prod
Script đã có cơ chế tự động chuyển sang sử dụng Docker để chạy lệnh `psql` nếu máy bạn chưa cài đặt PostgreSQL Client. Bạn chỉ cần đảm bảo Docker Desktop đang bật.

---

## 📝 Lưu ý về dữ liệu
- File SQL migration nằm tại: `supabase/migrations/20231027_create_landing_tables.sql`.
- Script sẽ tự động tạo dữ liệu mẫu cho **Hero Section** và **Lộ trình 4 tuần** nếu các bảng này đang trống.
- Nếu bạn thay đổi `PREFIX` trong `src/constants/tables.ts`, hãy nhớ cập nhật tên bảng tương ứng trong file SQL.
