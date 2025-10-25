-- Remove reward_gold column from sections table
ALTER TABLE public.sections DROP COLUMN IF EXISTS reward_gold;