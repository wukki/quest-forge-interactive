-- Add healing_value column to reward_items table
ALTER TABLE reward_items 
ADD COLUMN healing_value integer DEFAULT 2;

COMMENT ON COLUMN reward_items.healing_value IS 'Healing value for food type items';