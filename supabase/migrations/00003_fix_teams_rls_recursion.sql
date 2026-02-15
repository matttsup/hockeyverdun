-- Fix teams RLS: INSERT needs WITH CHECK (coach_id = my coach)
-- SELECT/UPDATE/DELETE use team_accessible_by_user for existing rows

CREATE OR REPLACE FUNCTION public.get_my_coach_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM coaches WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.team_accessible_by_user(p_team_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p_coach_id uuid;
BEGIN
  SELECT coach_id INTO p_coach_id FROM teams WHERE id = p_team_id;
  IF p_coach_id IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM coaches WHERE user_id = auth.uid() AND id = p_coach_id) THEN
    RETURN true;
  END IF;
  IF EXISTS (
    SELECT 1 FROM players p
    JOIN parents par ON p.parent_id = par.id
    WHERE par.user_id = auth.uid() AND p.team_id = p_team_id
  ) THEN
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

DROP POLICY IF EXISTS "Coaches can manage their teams" ON teams;
DROP POLICY IF EXISTS "Parents can view team of their children" ON teams;
DROP POLICY IF EXISTS "Allow signup trigger teams" ON teams;

-- Coach INSERT: vérifier que coach_id appartient à l'utilisateur (sans toucher à teams = pas de récursion)
CREATE OR REPLACE FUNCTION public.coach_belongs_to_user(p_coach_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM coaches WHERE id = p_coach_id AND user_id = auth.uid());
$$;

CREATE POLICY "Coaches can insert teams" ON teams
  FOR INSERT WITH CHECK (public.coach_belongs_to_user(coach_id));

-- Coach SELECT/UPDATE/DELETE: for existing rows
CREATE POLICY "Coaches can manage their teams" ON teams
  FOR ALL
  USING (public.team_accessible_by_user(id))
  WITH CHECK (public.team_accessible_by_user(id));

CREATE POLICY "Parents can view team of their children" ON teams
  FOR SELECT USING (public.team_accessible_by_user(id));

CREATE POLICY "Allow signup trigger teams" ON teams
  FOR INSERT TO service_role WITH CHECK (true);
