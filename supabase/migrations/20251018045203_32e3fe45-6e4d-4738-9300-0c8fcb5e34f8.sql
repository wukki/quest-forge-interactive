-- Add escape_health column to enemies table
ALTER TABLE public.enemies 
ADD COLUMN escape_health integer DEFAULT NULL;

COMMENT ON COLUMN public.enemies.escape_health IS 'Optional health threshold at which combat choices become available';