-- Migration: Create Landing Page Tables with 'landing_' prefix
-- Generated for Xinh Spa Management System

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Hero Content Table
CREATE TABLE IF NOT EXISTS landing_hero (
    id TEXT PRIMARY KEY DEFAULT 'global',
    title TEXT NOT NULL DEFAULT 'Chuyên Trị Mụn – Phun Xăm – Chăm Sóc Da Chuẩn Spa',
    subtitle TEXT NOT NULL DEFAULT 'Liệu trình cá nhân hoá theo từng tình trạng da – Cam kết rõ ràng – Đặt lịch nhanh trong 30 giây',
    bg_url TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    button_text TEXT NOT NULL DEFAULT 'Đặt lịch ngay',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Roadmap (Treatment Stages) Table
CREATE TABLE IF NOT EXISTS landing_roadmap (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    week INT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT,
    "order" INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Testimonials Table
CREATE TABLE IF NOT EXISTS landing_testimonials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    stars INT DEFAULT 5,
    avatar_url TEXT,
    is_highlighted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Contacts (Leads from Landing Page) Table
CREATE TABLE IF NOT EXISTS landing_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone TEXT NOT NULL,
    source TEXT DEFAULT 'landing_page',
    status TEXT DEFAULT 'new',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Core Tables Hotfix (If not exists)
CREATE TABLE IF NOT EXISTS landing_combos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    price NUMERIC NOT NULL DEFAULT 0,
    description TEXT,
    is_deleted BOOLEAN DEFAULT false,
    is_hot BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
);

-- Ensure columns exist (for existing tables)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='landing_combos' AND column_name='is_deleted') THEN
        ALTER TABLE landing_combos ADD COLUMN is_deleted BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='landing_combos' AND column_name='is_hot') THEN
        ALTER TABLE landing_combos ADD COLUMN is_hot BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='landing_combos' AND column_name='image_url') THEN
        ALTER TABLE landing_combos ADD COLUMN image_url TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='landing_testimonials' AND column_name='avatar_url') THEN
        ALTER TABLE landing_testimonials ADD COLUMN avatar_url TEXT;
    END IF;
END $$;

-- RLS Policies (Security)
ALTER TABLE landing_hero ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_roadmap ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_combos ENABLE ROW LEVEL SECURITY;

-- 1. Hero Policies
DROP POLICY IF EXISTS "Allow public read on hero" ON landing_hero;
CREATE POLICY "Allow public read on hero" ON landing_hero FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow auth all on hero" ON landing_hero;
CREATE POLICY "Allow auth all on hero" ON landing_hero FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 2. Roadmap Policies
DROP POLICY IF EXISTS "Allow public read on roadmap" ON landing_roadmap;
CREATE POLICY "Allow public read on roadmap" ON landing_roadmap FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow auth all on roadmap" ON landing_roadmap;
CREATE POLICY "Allow auth all on roadmap" ON landing_roadmap FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 3. Testimonials Policies
DROP POLICY IF EXISTS "Allow public read on testimonials" ON landing_testimonials;
CREATE POLICY "Allow public read on testimonials" ON landing_testimonials FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow auth all on testimonials" ON landing_testimonials;
CREATE POLICY "Allow auth all on testimonials" ON landing_testimonials FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 4. Contacts Policies (Leads)
DROP POLICY IF EXISTS "Allow public insert on contacts" ON landing_contacts;
CREATE POLICY "Allow public insert on contacts" ON landing_contacts FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow auth all on contacts" ON landing_contacts;
CREATE POLICY "Allow auth all on contacts" ON landing_contacts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 5. Combos Policies
DROP POLICY IF EXISTS "Allow public read on combos" ON landing_combos;
CREATE POLICY "Allow public read on combos" ON landing_combos FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow auth all on combos" ON landing_combos;
CREATE POLICY "Allow auth all on combos" ON landing_combos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Clean up existing data to ensure idempotent runs
TRUNCATE TABLE landing_hero CASCADE;
TRUNCATE TABLE landing_roadmap CASCADE;

-- Insert initial data
INSERT INTO landing_hero (id, title, subtitle) 
VALUES ('global', 'Chuyên Trị Mụn – Phun Xăm – Chăm Sóc Da Chuẩn Spa', 'Liệu trình cá nhân hoá theo từng tình trạng da – Cam kết rõ ràng – Đặt lịch nhanh trong 30 giây');

INSERT INTO landing_roadmap (week, title, description, "order") VALUES 
(1, 'Làm sạch sâu & Thải độc', 'Loại bỏ tạp chất, chuẩn bị nền da.', 1),
(2, 'Điều trị chuyên sâu', 'Tác động vào gốc mụn/vấn đề da.', 2),
(3, 'Phục hồi & Tái tạo', 'Nuôi dưỡng da, giảm kích ứng.', 3),
(4, 'Duy trì & Bảo vệ', 'Củng cố hàng rào bảo vệ da.', 4);

-- 6. Reload PostgREST Schema Cache
NOTIFY pgrst, 'reload schema';
