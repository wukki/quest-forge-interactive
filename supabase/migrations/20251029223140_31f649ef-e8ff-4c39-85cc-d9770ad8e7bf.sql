-- Add luck test on hit functionality to enemies table
ALTER TABLE public.enemies 
ADD COLUMN requires_luck_test_on_hit boolean NOT NULL DEFAULT false,
ADD COLUMN luck_failure_section integer;