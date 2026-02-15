-- Permettre aux coachs d'ajouter des joueurs avec l'email du parent même si non inscrit
-- Le parent "invité" aura user_id = NULL jusqu'à son inscription

ALTER TABLE parents ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE parents DROP CONSTRAINT IF EXISTS parents_user_id_key;

-- Recréer UNIQUE sur user_id (NULL autorisé, un user_id ne peut apparaître qu'une fois)
CREATE UNIQUE INDEX parents_user_id_key ON parents (user_id) WHERE user_id IS NOT NULL;

-- Permettre aux coachs d'insérer des parents invités (email sans user_id)
CREATE POLICY "Coaches can insert invited parents" ON parents
  FOR INSERT
  WITH CHECK (
    user_id IS NULL
    AND EXISTS (SELECT 1 FROM coaches WHERE user_id = auth.uid())
  );

-- Mettre à jour le trigger d'inscription : si un parent invité existe déjà (même email), le lier
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_name TEXT;
  new_coach_id UUID;
  existing_parent_id UUID;
BEGIN
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'parent');
  user_name := COALESCE(NEW.raw_user_meta_data->>'name', 'Utilisateur');

  INSERT INTO public.profiles (user_id, role, name)
  VALUES (NEW.id, user_role, user_name);

  IF user_role = 'coach' THEN
    INSERT INTO public.coaches (user_id, name)
    VALUES (NEW.id, user_name)
    RETURNING id INTO new_coach_id;
    INSERT INTO public.teams (coach_id, name)
    VALUES (new_coach_id, 'Mon équipe');
  ELSE
    SELECT id INTO existing_parent_id FROM public.parents
    WHERE email = LOWER(NEW.email) AND user_id IS NULL LIMIT 1;
    IF existing_parent_id IS NOT NULL THEN
      UPDATE public.parents SET user_id = NEW.id, name = user_name
      WHERE id = existing_parent_id;
    ELSE
      INSERT INTO public.parents (user_id, name, email)
      VALUES (NEW.id, user_name, NEW.email);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
