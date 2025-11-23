-- Remove default value from healing_value column
ALTER TABLE reward_items 
ALTER COLUMN healing_value DROP DEFAULT;

-- Set all existing records to NULL
UPDATE reward_items 
SET healing_value = NULL;

COMMENT ON COLUMN reward_items.healing_value IS 'Healing value for food type items (NULL for non-food items)';