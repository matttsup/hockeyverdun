-- Trigger pour créer automatiquement profile, coach/parent et équipe à l'inscription
-- Cela évite les problèmes de RLS et de session au moment du signUp

-- Politiques RLS pour permettre au trigger (exécuté par postgres) d'insérer
CREATE POLICY "Allow signup trigger profiles" ON profiles
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Allow signup trigger coaches" ON coaches
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Allow signup trigger parents" ON parents
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Allow signup trigger teams" ON teams
  FOR INSERT TO service_role WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_name TEXT;
  new_coach_id UUID;
BEGIN
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'parent');
  user_name := COALESCE(NEW.raw_user_meta_data->>'name', 'Utilisateur');

  -- Créer le profil
  INSERT INTO public.profiles (user_id, role, name)
  VALUES (NEW.id, user_role, user_name);

  -- Créer coach ou parent
  IF user_role = 'coach' THEN
    INSERT INTO public.coaches (user_id, name)
    VALUES (NEW.id, user_name)
    RETURNING id INTO new_coach_id;

    -- Créer l'équipe par défaut
    INSERT INTO public.teams (coach_id, name)
    VALUES (new_coach_id, 'Mon équipe');
  ELSE
    INSERT INTO public.parents (user_id, name, email)
    VALUES (NEW.id, user_name, NEW.email);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Supprimer l'ancien trigger s'il existe
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Créer le trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
