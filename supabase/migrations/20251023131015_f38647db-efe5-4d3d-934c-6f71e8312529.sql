-- Remove gold and provisions from adventures table
ALTER TABLE public.adventures 
DROP COLUMN IF EXISTS starting_gold,
DROP COLUMN IF EXISTS starting_provisions;

-- Remove gold and provisions from game_saves table
ALTER TABLE public.game_saves
DROP COLUMN IF EXISTS gold,
DROP COLUMN IF EXISTS provisions;