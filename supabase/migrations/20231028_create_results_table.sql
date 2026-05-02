
CREATE TABLE IF NOT EXISTS landing_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    before_image_url TEXT NOT NULL,
    after_image_url TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE landing_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read on results" ON landing_results;
CREATE POLICY "Allow public read on results" ON landing_results FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow auth all on results" ON landing_results;
CREATE POLICY "Allow auth all on results" ON landing_results FOR ALL TO authenticated USING (true) WITH CHECK (true);
NOTIFY pgrst, 'reload schema';
