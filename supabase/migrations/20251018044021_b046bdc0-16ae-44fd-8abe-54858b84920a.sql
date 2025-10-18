-- Add show_during_combat column to choices table
ALTER TABLE public.choices
ADD COLUMN show_during_combat boolean DEFAULT false;

-- Add health_threshold column for combat choices
ALTER TABLE public.choices
ADD COLUMN health_threshold integer DEFAULT NULL;

-- Add target_enemy_name column for combat choices
ALTER TABLE public.choices
ADD COLUMN target_enemy_name text DEFAULT NULL;

COMMENT ON COLUMN public.choices.show_during_combat IS 'If true, this choice can appear during combat';
COMMENT ON COLUMN public.choices.health_threshold IS 'Enemy health threshold that triggers this choice during combat';
COMMENT ON COLUMN public.choices.target_enemy_name IS 'Name of the enemy this choice targets during combat';