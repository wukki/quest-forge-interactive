-- Add stat requirement fields to choices table
ALTER TABLE public.choices 
ADD COLUMN stat_requirement_type TEXT CHECK (stat_requirement_type IN ('health', 'skill', 'luck', 'honor')),
ADD COLUMN stat_requirement_operator TEXT CHECK (stat_requirement_operator IN ('>', '<', '>=', '<=', '==')),
ADD COLUMN stat_requirement_value INTEGER;