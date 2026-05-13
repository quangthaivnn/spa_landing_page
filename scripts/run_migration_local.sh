#!/bin/bash

# Dừng chương trình nếu có lỗi
set -e

echo "=========================================================="
echo "    LANDING PAGE MIGRATION - LOCAL DOCKER                 "
echo "=========================================================="
echo ""

# Đường dẫn tới thư mục migrations
MIGRATION_DIR="supabase/migrations"

if [ ! -d "$MIGRATION_DIR" ]; then
  echo "❌ Lỗi: Không tìm thấy thư mục $MIGRATION_DIR"
  exit 1
fi

# Tải biến môi trường từ .env.local nếu có
if [ -f .env.local ]; then
  # Xóa ký tự \r (CRLF) trước khi export để tránh lỗi khi chạy trên Windows
  export $(grep -v '^#' .env.local | tr -d '\r' | xargs)
fi

# Nếu SUPABASE_DB_URL trống, thử lắp ghép từ các thông số lẻ
if [ -z "$SUPABASE_DB_URL" ] && [ ! -z "$SUPABASE_DB_HOST" ]; then
  echo "💡 Đang tự động lắp ghép URL từ các thông số chi tiết trong .env.local..."
  SUPABASE_DB_URL="postgresql://${SUPABASE_DB_USER}:${SUPABASE_DB_PASSWORD}@${SUPABASE_DB_HOST}:${SUPABASE_DB_PORT}/${SUPABASE_DB_NAME}"
fi

# Lệnh psql không hỗ trợ các tham số như pgbouncer=true, ta cần cắt bỏ phần query string
if [ ! -z "$SUPABASE_DB_URL" ]; then
  SUPABASE_DB_URL="${SUPABASE_DB_URL%%\?*}"
fi

echo "▶ Đang thực thi migrate trên môi trường Local..."

# Lấy danh sách các file SQL và sắp xếp theo tên
FILES=$(ls $MIGRATION_DIR/*.sql | sort)

for SQL_FILE in $FILES; do
  echo "----------------------------------------------------------"
  echo "📄 Đang xử lý: $SQL_FILE"
  
  if [ ! -z "$SUPABASE_DB_URL" ] && command -v psql >/dev/null 2>&1; then
    psql "$SUPABASE_DB_URL" -f "$SQL_FILE"
  else
    export MSYS_NO_PATHCONV=1
    docker exec -i spa-db-1 psql -U postgres -d postgres < "$SQL_FILE"
  fi
done

echo ""
echo "=========================================================="
echo "🎉 HOÀN TẤT! Tất cả migration đã được thực thi."
echo "=========================================================="
