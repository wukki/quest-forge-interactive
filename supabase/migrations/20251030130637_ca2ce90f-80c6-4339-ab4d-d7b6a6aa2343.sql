-- Add missing columns to reward_items table
ALTER TABLE public.reward_items 
  ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN type TEXT NOT NULL DEFAULT 'tool',
  ADD COLUMN weapon_type TEXT,
  ADD COLUMN reusable BOOLEAN DEFAULT false,
  ADD COLUMN modifiers JSONB;

-- Add reward columns to enemies table
ALTER TABLE public.enemies
  ADD COLUMN reward_gold INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN reward_items JSONB NOT NULL DEFAULT '[]'::jsonb;