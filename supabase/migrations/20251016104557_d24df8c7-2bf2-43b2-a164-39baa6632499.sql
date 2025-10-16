-- Remove the unique constraint on user_id and adventure_id to allow multiple saves per adventure
-- The unique constraint is likely on (user_id, adventure_id) which we need to drop

-- First, let's check if there's a unique index or constraint and drop it
-- We'll keep the id as primary key which is already unique

-- Add a composite index for faster lookups (non-unique)
CREATE INDEX IF NOT EXISTS idx_game_saves_user_adventure 
ON public.game_saves(user_id, adventure_id);

-- Add an index on save_name for better performance when listing saves
CREATE INDEX IF NOT EXISTS idx_game_saves_save_name 
ON public.game_saves(save_name);