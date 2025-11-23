-- Restore healing_value for existing food items
UPDATE reward_items 
SET healing_value = 2 
WHERE type = 'food' 
  AND healing_value IS NULL;

COMMENT ON COLUMN reward_items.healing_value IS 'Healing value for food type items (defaults to 2 for food, NULL for non-food items)';