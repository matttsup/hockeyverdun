-- Permettre 2 parents (2 courriels) par joueur

ALTER TABLE players
  ADD COLUMN parent2_id UUID REFERENCES parents(id) ON DELETE SET NULL;

-- Les deux parents doivent être différents
ALTER TABLE players
  ADD CONSTRAINT players_parents_different CHECK (parent_id IS DISTINCT FROM parent2_id);

-- Mettre à jour team_accessible_by_user pour inclure parent2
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
    JOIN parents par ON (p.parent_id = par.id OR p.parent2_id = par.id)
    WHERE par.user_id = auth.uid() AND p.team_id = p_team_id
  ) THEN
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

-- Mettre à jour les politiques RLS pour inclure parent2_id

-- Players: parents peuvent voir/modifier leurs enfants (parent 1 ou 2)
DROP POLICY IF EXISTS "Parents can view own children" ON players;
CREATE POLICY "Parents can view own children" ON players
  FOR SELECT USING (
    parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
    OR parent2_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Parents can update own children" ON players;
CREATE POLICY "Parents can update own children" ON players
  FOR UPDATE USING (
    parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
    OR parent2_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
  );

-- Events: parents peuvent voir les événements de l'équipe de leurs enfants
DROP POLICY IF EXISTS "Parents can view events of their team" ON events;
CREATE POLICY "Parents can view events of their team" ON events
  FOR SELECT USING (
    team_id IN (
      SELECT team_id FROM players
      WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
         OR parent2_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
    )
  );

-- Attendances: parents peuvent gérer les présences de leurs enfants
DROP POLICY IF EXISTS "Parents can manage attendance for their children" ON attendances;
CREATE POLICY "Parents can manage attendance for their children" ON attendances
  FOR ALL USING (
    filled_by IN (SELECT id FROM parents WHERE user_id = auth.uid())
    AND player_id IN (
      SELECT id FROM players
      WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
         OR parent2_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
    )
  );

-- Attendances: parents peuvent voir les présences de l'équipe
DROP POLICY IF EXISTS "Parents can view attendances of team" ON attendances;
CREATE POLICY "Parents can view attendances of team" ON attendances
  FOR SELECT USING (
    event_id IN (
      SELECT id FROM events WHERE team_id IN (
        SELECT team_id FROM players
        WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
           OR parent2_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
      )
    )
  );
