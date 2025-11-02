-- Add section_type column to sections table
CREATE TYPE section_type AS ENUM ('default', 'harc', 'halál', 'győzelem');

ALTER TABLE public.sections
ADD COLUMN section_type section_type NOT NULL DEFAULT 'default';