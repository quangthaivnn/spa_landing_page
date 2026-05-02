ALTER TABLE landing_contacts ADD COLUMN IF NOT EXISTS processed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE landing_contacts ADD COLUMN IF NOT EXISTS process_note TEXT;
ALTER TABLE landing_contacts ADD COLUMN IF NOT EXISTS processed_by TEXT REFERENCES staff(id);