-- Add pre_combat_damage column to enemies table
ALTER TABLE public.enemies 
ADD COLUMN pre_combat_damage integer NOT NULL DEFAULT 0;