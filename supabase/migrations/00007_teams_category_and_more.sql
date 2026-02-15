-- Ajouter catégorie et autres caractéristiques aux équipes

ALTER TABLE teams
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS division TEXT,
  ADD COLUMN IF NOT EXISTS season_year TEXT,
  ADD COLUMN IF NOT EXISTS club_name TEXT;

COMMENT ON COLUMN teams.category IS 'Catégorie d''âge (ex: U8, U10, U12, U14, Bantam)';
COMMENT ON COLUMN teams.division IS 'Division (ex: BB, B, C)';
COMMENT ON COLUMN teams.season_year IS 'Saison (ex: 2024-2025)';
COMMENT ON COLUMN teams.club_name IS 'Nom du club ou association';
