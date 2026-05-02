-- Add video_url column to landing_testimonials
ALTER TABLE landing_testimonials ADD COLUMN IF NOT EXISTS video_url TEXT;
