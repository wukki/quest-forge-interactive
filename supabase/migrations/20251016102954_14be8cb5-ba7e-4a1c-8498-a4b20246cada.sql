-- Add server-side validation for nickname format
ALTER TABLE profiles 
ADD CONSTRAINT nickname_format 
CHECK (nickname IS NULL OR (nickname ~ '^[a-zA-Z0-9_-]{1,30}$'));