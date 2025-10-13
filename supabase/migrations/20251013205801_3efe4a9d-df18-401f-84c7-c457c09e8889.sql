-- Add honor/reputation points to adventures and choices
ALTER TABLE adventures 
ADD COLUMN starting_honor integer NOT NULL DEFAULT 10;

ALTER TABLE choices 
ADD COLUMN consequence_honor integer DEFAULT 0;