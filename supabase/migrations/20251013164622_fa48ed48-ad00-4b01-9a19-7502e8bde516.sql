-- Add reward columns to sections table
ALTER TABLE public.sections 
ADD COLUMN reward_items jsonb DEFAULT '[]'::jsonb,
ADD COLUMN reward_gold integer DEFAULT 0;

-- Remove reward columns from enemies table
ALTER TABLE public.enemies 
DROP COLUMN reward_items,
DROP COLUMN reward_gold;