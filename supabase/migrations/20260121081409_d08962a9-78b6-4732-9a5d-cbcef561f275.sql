-- Add martial art penalty columns to enemies table
ALTER TABLE enemies 
ADD COLUMN required_martial_art_for_penalty text DEFAULT NULL,
ADD COLUMN martial_art_skill_penalty integer DEFAULT 0;

COMMENT ON COLUMN enemies.required_martial_art_for_penalty IS 
  'Melyik harcművészet aktiválja a módosítót (pontos név)';
COMMENT ON COLUMN enemies.martial_art_skill_penalty IS 
  'Mennyivel csökken az ellenség Ügyessége, ha a játékos rendelkezik a képességgel';