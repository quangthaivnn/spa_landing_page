#!/bin/bash

# Dừng chương trình nếu có lỗi
set -e

# Example run command:
# sh scripts/run_migration_prod.sh "postgresql://postgres.xxx:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres"

# Tải tất cả biến từ .env (nếu có)
if [ -f .env ]; then
  echo "💡 Đang tải cấu hình từ .env..."
  export $(grep -v '^#' .env | tr -d '\r' | xargs)
fi

# Ưu tiên lấy từ tham số truyền vào
DB_URL="$1"

if [ -z "$DB_URL" ] && [ ! -z "$SUPABASE_DB_URL" ]; then
  DB_URL="$SUPABASE_DB_URL"
fi

if [ -z "$DB_URL" ]; then
  if [ ! -z "$SUPABASE_DB_HOST" ]; then
    echo "💡 Đang tự động lắp ghép URL từ các thông số chi tiết trong .env..."
    # Ghép chuỗi theo định dạng postgresql://user:password@host:port/name?params
    DB_URL="postgresql://${SUPABASE_DB_USER}:${SUPABASE_DB_PASSWORD}@${SUPABASE_DB_HOST}:${SUPABASE_DB_PORT}/${SUPABASE_DB_NAME}?${SUPABASE_DB_PARAMS}"
  fi
fi

if [ -z "$DB_URL" ]; then
  echo "❌ Lỗi: Bạn cần cung cấp Database URL cho Production."
  echo "Cách 1: Truyền trực tiếp: ./scripts/run_migration_prod.sh \"postgresql://...\""
  echo "Cách 2: Cấu hình biến SUPABASE_DB_URL hoặc các thông số chi tiết trong file .env"
  exit 1
fi

# Kiểm tra định dạng URL
if [[ ! "$DB_URL" =~ ^postgres(ql)?:// ]]; then
  echo "❌ Lỗi: Database URL không hợp lệ!"
  echo "Chuỗi kết nối bắt buộc phải bắt đầu bằng 'postgresql://' hoặc 'postgres://'"
  exit 1
fi

echo "=========================================================="
echo "    LANDING PAGE MIGRATION - PRODUCTION                   "
echo "=========================================================="
# Lệnh psql không hỗ trợ các tham số như pgbouncer=true, ta cần cắt bỏ phần query string
DB_URL="${DB_URL%%\?*}"

echo "Máy Chủ URL (đã chuẩn hóa): $DB_URL"
echo ""

# Đường dẫn tới thư mục migrations
MIGRATION_DIR="supabase/migrations"

if [ ! -d "$MIGRATION_DIR" ]; then
  echo "❌ Lỗi: Không tìm thấy thư mục $MIGRATION_DIR"
  exit 1
fi

echo "▶ Đang thực thi migrate trên môi trường Production..."

# Lấy danh sách các file SQL và sắp xếp theo tên
FILES=$(ls $MIGRATION_DIR/*.sql | sort)

for SQL_FILE in $FILES; do
  echo "----------------------------------------------------------"
  echo "📄 Đang xử lý: $SQL_FILE"
  
  if command -v psql >/dev/null 2>&1; then
    psql "$DB_URL" -f "$SQL_FILE"
  elif command -v docker >/dev/null 2>&1; then
    echo "💡 Gợi ý: Không tìm thấy lệnh psql, đang sử dụng Docker để thực thi..."
    export MSYS_NO_PATHCONV=1
    docker run --rm -i postgres psql "$DB_URL" < "$SQL_FILE"
  else
    echo "❌ Lỗi: Bạn cần cài đặt lệnh psql hoặc Docker để thực thi file .sql"
    exit 1
  fi
done

echo ""
echo "=========================================================="
echo "🎉 THÀNH CÔNG! Database Production đã được cập nhật."
echo "=========================================================="
