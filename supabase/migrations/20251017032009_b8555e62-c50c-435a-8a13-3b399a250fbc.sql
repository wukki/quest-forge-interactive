-- Drop the unique constraint on game_saves table
ALTER TABLE public.game_saves 
DROP CONSTRAINT IF EXISTS game_saves_user_id_adventure_id_key;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_game_saves_user_adventure 
ON public.game_saves(user_id, adventure_id);

CREATE INDEX IF NOT EXISTS idx_game_saves_updated_at 
ON public.game_saves(updated_at DESC);