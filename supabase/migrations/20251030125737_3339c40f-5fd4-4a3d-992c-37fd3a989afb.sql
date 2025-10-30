-- Create reward_items table
CREATE TABLE public.reward_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  damage INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.reward_items ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view reward_items of published adventures"
ON public.reward_items
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM sections s
    JOIN adventures a ON s.adventure_id = a.id
    WHERE s.id = reward_items.section_id
    AND (a.published = true OR has_role(auth.uid(), 'admin'::app_role))
  )
);

CREATE POLICY "Only admins can insert reward_items"
ON public.reward_items
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can update reward_items"
ON public.reward_items
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can delete reward_items"
ON public.reward_items
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Migrate existing data from sections.reward_items jsonb to reward_items table
INSERT INTO public.reward_items (section_id, name, damage)
SELECT 
  s.id,
  item->>'name',
  NULLIF(item->>'damage', '')::integer
FROM 
  sections s,
  jsonb_array_elements(COALESCE(s.reward_items, '[]'::jsonb)) AS item
WHERE 
  jsonb_array_length(COALESCE(s.reward_items, '[]'::jsonb)) > 0;

-- Remove the reward_items column from sections table
ALTER TABLE public.sections DROP COLUMN reward_items;