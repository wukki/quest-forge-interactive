-- Create user_roles table (app_role enum already exists)
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (if not exists)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for user_roles
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
CREATE POLICY "Only admins can insert roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update roles" ON public.user_roles;
CREATE POLICY "Only admins can update roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete roles" ON public.user_roles;
CREATE POLICY "Only admins can delete roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create adventures table
CREATE TABLE IF NOT EXISTS public.adventures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    starting_skill INTEGER NOT NULL DEFAULT 9,
    starting_health INTEGER NOT NULL DEFAULT 20,
    starting_luck INTEGER NOT NULL DEFAULT 10,
    starting_gold INTEGER NOT NULL DEFAULT 10,
    starting_provisions INTEGER NOT NULL DEFAULT 10,
    starting_inventory JSONB DEFAULT '[]'::jsonb,
    martial_arts JSONB DEFAULT '[]'::jsonb,
    published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.adventures ENABLE ROW LEVEL SECURITY;

-- RLS Policies for adventures
DROP POLICY IF EXISTS "Anyone can view published adventures" ON public.adventures;
CREATE POLICY "Anyone can view published adventures"
ON public.adventures
FOR SELECT
USING (published = true OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can insert adventures" ON public.adventures;
CREATE POLICY "Only admins can insert adventures"
ON public.adventures
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update adventures" ON public.adventures;
CREATE POLICY "Only admins can update adventures"
ON public.adventures
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete adventures" ON public.adventures;
CREATE POLICY "Only admins can delete adventures"
ON public.adventures
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create sections table
CREATE TABLE IF NOT EXISTS public.sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    adventure_id UUID REFERENCES public.adventures(id) ON DELETE CASCADE NOT NULL,
    section_number INTEGER NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (adventure_id, section_number)
);

-- Enable RLS
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sections
DROP POLICY IF EXISTS "Anyone can view sections of published adventures" ON public.sections;
CREATE POLICY "Anyone can view sections of published adventures"
ON public.sections
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.adventures 
        WHERE id = sections.adventure_id 
        AND (published = true OR public.has_role(auth.uid(), 'admin'))
    )
);

DROP POLICY IF EXISTS "Only admins can insert sections" ON public.sections;
CREATE POLICY "Only admins can insert sections"
ON public.sections
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update sections" ON public.sections;
CREATE POLICY "Only admins can update sections"
ON public.sections
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete sections" ON public.sections;
CREATE POLICY "Only admins can delete sections"
ON public.sections
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create choices table
CREATE TABLE IF NOT EXISTS public.choices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE NOT NULL,
    choice_id TEXT NOT NULL,
    text TEXT NOT NULL,
    consequence TEXT,
    next_section INTEGER NOT NULL,
    required_item TEXT,
    required_gold INTEGER,
    test_type TEXT,
    test_difficulty INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.choices ENABLE ROW LEVEL SECURITY;

-- RLS Policies for choices
DROP POLICY IF EXISTS "Anyone can view choices of published adventures" ON public.choices;
CREATE POLICY "Anyone can view choices of published adventures"
ON public.choices
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.sections s
        JOIN public.adventures a ON s.adventure_id = a.id
        WHERE s.id = choices.section_id 
        AND (a.published = true OR public.has_role(auth.uid(), 'admin'))
    )
);

DROP POLICY IF EXISTS "Only admins can insert choices" ON public.choices;
CREATE POLICY "Only admins can insert choices"
ON public.choices
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update choices" ON public.choices;
CREATE POLICY "Only admins can update choices"
ON public.choices
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete choices" ON public.choices;
CREATE POLICY "Only admins can delete choices"
ON public.choices
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create enemies table (for combat)
CREATE TABLE IF NOT EXISTS public.enemies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    health INTEGER NOT NULL,
    skill INTEGER NOT NULL,
    reward_gold INTEGER DEFAULT 0,
    reward_items JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.enemies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for enemies
DROP POLICY IF EXISTS "Anyone can view enemies of published adventures" ON public.enemies;
CREATE POLICY "Anyone can view enemies of published adventures"
ON public.enemies
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.sections s
        JOIN public.adventures a ON s.adventure_id = a.id
        WHERE s.id = enemies.section_id 
        AND (a.published = true OR public.has_role(auth.uid(), 'admin'))
    )
);

DROP POLICY IF EXISTS "Only admins can insert enemies" ON public.enemies;
CREATE POLICY "Only admins can insert enemies"
ON public.enemies
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update enemies" ON public.enemies;
CREATE POLICY "Only admins can update enemies"
ON public.enemies
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete enemies" ON public.enemies;
CREATE POLICY "Only admins can delete enemies"
ON public.enemies
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create combat_info table (for victory/defeat section numbers)
CREATE TABLE IF NOT EXISTS public.combat_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE NOT NULL UNIQUE,
    on_victory INTEGER NOT NULL,
    on_defeat INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.combat_info ENABLE ROW LEVEL SECURITY;

-- RLS Policies for combat_info
DROP POLICY IF EXISTS "Anyone can view combat_info of published adventures" ON public.combat_info;
CREATE POLICY "Anyone can view combat_info of published adventures"
ON public.combat_info
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.sections s
        JOIN public.adventures a ON s.adventure_id = a.id
        WHERE s.id = combat_info.section_id 
        AND (a.published = true OR public.has_role(auth.uid(), 'admin'))
    )
);

DROP POLICY IF EXISTS "Only admins can insert combat_info" ON public.combat_info;
CREATE POLICY "Only admins can insert combat_info"
ON public.combat_info
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can update combat_info" ON public.combat_info;
CREATE POLICY "Only admins can update combat_info"
ON public.combat_info
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Only admins can delete combat_info" ON public.combat_info;
CREATE POLICY "Only admins can delete combat_info"
ON public.combat_info
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
DROP TRIGGER IF EXISTS update_adventures_updated_at ON public.adventures;
CREATE TRIGGER update_adventures_updated_at
    BEFORE UPDATE ON public.adventures
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_sections_updated_at ON public.sections;
CREATE TRIGGER update_sections_updated_at
    BEFORE UPDATE ON public.sections
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();