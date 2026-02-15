-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles: links auth.users to app roles (coach/parent)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('coach', 'parent')),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Coaches
CREATE TABLE coaches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Parents
CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id),
  UNIQUE(email)
);

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Players
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  jersey_number INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Events (practices and matches)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  arena TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('practice', 'match')),
  opponents TEXT,
  jersey_color TEXT CHECK (jersey_color IN ('light', 'dark')),
  home_score INTEGER,
  away_score INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attendances (coach can also have attendance - we use player_id for coach, need to handle)
-- For coach attendance: we'll add a separate coach_attendances or use a flag
-- Simpler: add optional coach_attendance to events or a separate table
CREATE TABLE coach_attendances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'uncertain')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, coach_id)
);

-- Player attendances
CREATE TABLE attendances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  filled_by UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'uncertain')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, player_id)
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Coaches: coaches can manage their own record
CREATE POLICY "Coaches can view own" ON coaches
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Coaches can update own" ON coaches
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Coaches can insert own" ON coaches
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Parents: parents can manage their own record; coaches can view all for player assignment
CREATE POLICY "Parents can view own" ON parents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Parents can update own" ON parents
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Parents can insert own" ON parents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Coaches can view parents for player assignment" ON parents
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM coaches c WHERE c.user_id = auth.uid())
  );

-- Teams: coaches can CRUD their teams; parents can view teams of their children
CREATE POLICY "Coaches can manage their teams" ON teams
  FOR ALL USING (
    coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Parents can view team of their children" ON teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM players WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid()))
  );

-- Players: coaches can manage players of their teams; parents can view their children
CREATE POLICY "Coaches can manage players of their teams" ON players
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid()))
  );

CREATE POLICY "Parents can view own children" ON players
  FOR SELECT USING (
    parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
  );

CREATE POLICY "Parents can update own children" ON players
  FOR UPDATE USING (
    parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
  );

-- Events: coaches can CRUD; parents can view events of their team
CREATE POLICY "Coaches can manage events" ON events
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid()))
  );

CREATE POLICY "Parents can view events of their team" ON events
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM players WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid()))
  );

-- Coach attendances: coaches can manage their own
CREATE POLICY "Coaches can manage coach attendances" ON coach_attendances
  FOR ALL USING (
    coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- Attendances: parents can manage for their children; coaches and parents can view all for their team
CREATE POLICY "Parents can manage attendance for their children" ON attendances
  FOR ALL USING (
    filled_by IN (SELECT id FROM parents WHERE user_id = auth.uid())
    AND player_id IN (SELECT id FROM players WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid()))
  );

CREATE POLICY "Coaches can view attendances" ON attendances
  FOR SELECT USING (
    event_id IN (
      SELECT id FROM events WHERE team_id IN (
        SELECT id FROM teams WHERE coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
      )
    )
  );

CREATE POLICY "Parents can view attendances of team" ON attendances
  FOR SELECT USING (
    event_id IN (
      SELECT id FROM events WHERE team_id IN (
        SELECT team_id FROM players WHERE parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
      )
    )
  );

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Profile will be created manually during registration with role
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
