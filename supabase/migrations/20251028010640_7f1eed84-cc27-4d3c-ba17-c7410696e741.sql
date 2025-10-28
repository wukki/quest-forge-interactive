-- Remove consequence columns from choices table
ALTER TABLE choices DROP COLUMN consequence_health;
ALTER TABLE choices DROP COLUMN consequence_skill;
ALTER TABLE choices DROP COLUMN consequence_luck;
ALTER TABLE choices DROP COLUMN consequence_honor;