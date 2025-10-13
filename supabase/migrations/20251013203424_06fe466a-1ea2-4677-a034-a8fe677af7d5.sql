-- Add next_section_on_failure column to choices table for input-based choices
ALTER TABLE public.choices 
ADD COLUMN next_section_on_failure integer;