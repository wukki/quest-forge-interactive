-- Add cover_image and categories columns to adventures table
ALTER TABLE adventures
ADD COLUMN cover_image text,
ADD COLUMN categories jsonb DEFAULT '[]'::jsonb;