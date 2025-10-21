-- Remove starting_inventory column from adventures table
ALTER TABLE public.adventures 
DROP COLUMN IF EXISTS starting_inventory;