-- Add max stat columns to game_saves table
ALTER TABLE public.game_saves 
ADD COLUMN IF NOT EXISTS max_health INTEGER,
ADD COLUMN IF NOT EXISTS max_skill INTEGER,
ADD COLUMN IF NOT EXISTS max_luck INTEGER,
ADD COLUMN IF NOT EXISTS max_honor INTEGER;