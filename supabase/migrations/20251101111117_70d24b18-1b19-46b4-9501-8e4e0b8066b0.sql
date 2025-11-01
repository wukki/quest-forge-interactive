-- Add game over section columns to adventures table
ALTER TABLE public.adventures
ADD COLUMN death_section INTEGER,
ADD COLUMN dishonor_section INTEGER;

COMMENT ON COLUMN public.adventures.death_section IS 'Section ID to redirect when health reaches 0';
COMMENT ON COLUMN public.adventures.dishonor_section IS 'Section ID to redirect when honor reaches 0';