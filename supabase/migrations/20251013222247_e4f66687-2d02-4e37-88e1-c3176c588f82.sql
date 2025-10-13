-- Mentések tábla létrehozása
CREATE TABLE public.game_saves (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  adventure_id UUID NOT NULL REFERENCES public.adventures(id) ON DELETE CASCADE,
  current_section INTEGER NOT NULL DEFAULT 1,
  health INTEGER NOT NULL,
  skill INTEGER NOT NULL,
  luck INTEGER NOT NULL,
  honor INTEGER NOT NULL DEFAULT 10,
  gold INTEGER NOT NULL DEFAULT 10,
  provisions INTEGER NOT NULL DEFAULT 10,
  inventory JSONB DEFAULT '[]'::jsonb,
  selected_martial_art TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, adventure_id)
);

-- Enable RLS
ALTER TABLE public.game_saves ENABLE ROW LEVEL SECURITY;

-- RLS policies: felhasználók csak a saját mentéseiket láthatják/kezelhetik
CREATE POLICY "Users can view their own saves"
ON public.game_saves
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saves"
ON public.game_saves
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own saves"
ON public.game_saves
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saves"
ON public.game_saves
FOR DELETE
USING (auth.uid() = user_id);

-- Trigger az updated_at frissítéséhez
CREATE TRIGGER update_game_saves_updated_at
BEFORE UPDATE ON public.game_saves
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();