-- Add consequence fields to choices table
ALTER TABLE public.choices 
ADD COLUMN consequence_health integer DEFAULT 0,
ADD COLUMN consequence_skill integer DEFAULT 0,
ADD COLUMN consequence_luck integer DEFAULT 0;

-- Drop the old consequence text field
ALTER TABLE public.choices 
DROP COLUMN consequence;