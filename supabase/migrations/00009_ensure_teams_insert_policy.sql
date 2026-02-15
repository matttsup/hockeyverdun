-- S'assurer que la politique INSERT existe pour teams
-- (coach_belongs_to_user vérifie coach_id sans lire teams = pas de récursion)

DROP POLICY IF EXISTS "Coaches can insert teams" ON teams;
CREATE POLICY "Coaches can insert teams" ON teams
  FOR INSERT WITH CHECK (public.coach_belongs_to_user(coach_id));
