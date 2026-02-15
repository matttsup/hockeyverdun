-- Fix: "Coaches can manage their teams" avec FOR ALL bloque les INSERT
-- car team_accessible_by_user(id) échoue pour une nouvelle ligne.
-- On limite cette politique à SELECT, UPDATE, DELETE uniquement.

DROP POLICY IF EXISTS "Coaches can manage their teams" ON teams;

CREATE POLICY "Coaches can select their teams" ON teams
  FOR SELECT USING (public.team_accessible_by_user(id));

CREATE POLICY "Coaches can update their teams" ON teams
  FOR UPDATE
  USING (public.team_accessible_by_user(id))
  WITH CHECK (public.team_accessible_by_user(id));

CREATE POLICY "Coaches can delete their teams" ON teams
  FOR DELETE USING (public.team_accessible_by_user(id));
