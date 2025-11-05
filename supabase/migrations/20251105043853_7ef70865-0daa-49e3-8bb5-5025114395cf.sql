-- Add test_modifier column to choices table for luck test modifiers
ALTER TABLE public.choices 
ADD COLUMN test_modifier INTEGER DEFAULT 0;