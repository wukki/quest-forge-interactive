-- 1. special_skills tábla létrehozása
CREATE TABLE public.special_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    adventure_id UUID NOT NULL REFERENCES public.adventures(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    skill_bonus INTEGER DEFAULT 0,
    luck_bonus INTEGER DEFAULT 0,
    health_bonus INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(adventure_id, name)
);

-- 2. reward_items tábla módosítása
ALTER TABLE public.reward_items
ADD COLUMN special_skill_id UUID REFERENCES public.special_skills(id) ON DELETE CASCADE;

ALTER TABLE public.reward_items
ALTER COLUMN section_id DROP NOT NULL;

ALTER TABLE public.reward_items
ADD CONSTRAINT check_exactly_one_parent 
CHECK (
  (section_id IS NOT NULL AND special_skill_id IS NULL) OR
  (section_id IS NULL AND special_skill_id IS NOT NULL)
);

-- 3. RLS engedélyezése special_skills-re
ALTER TABLE public.special_skills ENABLE ROW LEVEL SECURITY;

-- 4. special_skills RLS policy-k
CREATE POLICY "Anyone can view special_skills of published adventures"
ON public.special_skills FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.adventures a
        WHERE a.id = special_skills.adventure_id
        AND (a.published = true OR has_role(auth.uid(), 'admin'::app_role))
    )
);

CREATE POLICY "Only admins can insert special_skills"
ON public.special_skills FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can update special_skills"
ON public.special_skills FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can delete special_skills"
ON public.special_skills FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- 5. reward_items RLS policy frissítése
DROP POLICY IF EXISTS "Anyone can view reward_items of published adventures" ON public.reward_items;

CREATE POLICY "Anyone can view reward_items of published adventures"
ON public.reward_items FOR SELECT
USING (
    (section_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM sections s
        JOIN adventures a ON s.adventure_id = a.id
        WHERE s.id = reward_items.section_id
        AND (a.published = true OR has_role(auth.uid(), 'admin'::app_role))
    ))
    OR
    (special_skill_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM special_skills ss
        JOIN adventures a ON ss.adventure_id = a.id
        WHERE ss.id = reward_items.special_skill_id
        AND (a.published = true OR has_role(auth.uid(), 'admin'::app_role))
    ))
);

-- 6. Adatmigráció - special_skills tábla feltöltése
INSERT INTO public.special_skills (adventure_id, name, description, skill_bonus, luck_bonus, health_bonus)
SELECT 
    a.id,
    (ma->>'name')::TEXT,
    (ma->>'description')::TEXT,
    COALESCE((ma->>'skillBonus')::INTEGER, 0),
    COALESCE((ma->>'luckBonus')::INTEGER, 0),
    COALESCE((ma->>'healthBonus')::INTEGER, 0)
FROM public.adventures a
CROSS JOIN LATERAL jsonb_array_elements(COALESCE(a.martial_arts, '[]'::jsonb)) AS ma
WHERE jsonb_typeof(a.martial_arts) = 'array';

-- 7. Adatmigráció - reward_items tábla feltöltése special skill itemekkel
INSERT INTO public.reward_items (special_skill_id, name, quantity, type, weapon_type, damage, reusable, modifiers)
SELECT 
    ss.id,
    (item->>'name')::TEXT,
    COALESCE((item->>'quantity')::INTEGER, 1),
    COALESCE((item->>'type')::TEXT, 'tool'),
    (item->>'weaponType')::TEXT,
    (item->>'damage')::INTEGER,
    COALESCE((item->>'reusable')::BOOLEAN, false),
    item->'modifiers'
FROM public.special_skills ss
JOIN public.adventures a ON a.id = ss.adventure_id
CROSS JOIN LATERAL jsonb_array_elements(COALESCE(a.martial_arts, '[]'::jsonb)) AS ma
CROSS JOIN LATERAL jsonb_array_elements(COALESCE(ma->'items', '[]'::jsonb)) AS item
WHERE (ma->>'name')::TEXT = ss.name
AND jsonb_typeof(ma->'items') = 'array';