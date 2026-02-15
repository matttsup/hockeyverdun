export type UserRole = "coach" | "parent";

export interface UserProfile {
  id: string;
  user_id: string;
  role: UserRole;
  name: string;
  created_at?: string;
}

export interface Parent extends UserProfile {
  role: "parent";
}

export interface Coach extends UserProfile {
  role: "coach";
}

export interface Team {
  id: string;
  name: string;
  coach_id: string;
  category?: string | null;
  division?: string | null;
  season_year?: string | null;
  club_name?: string | null;
  created_at?: string;
}

export interface Player {
  id: string;
  team_id: string;
  parent_id: string;
  parent2_id?: string | null;
  name: string;
  jersey_number?: number;
  created_at?: string;
}

export type EventType = "practice" | "match";
export type JerseyColor = "light" | "dark";
export type AttendanceStatus = "present" | "absent" | "uncertain";

export interface Event {
  id: string;
  team_id: string;
  event_date: string;
  start_time: string;
  end_time: string;
  arena: string;
  type: EventType;
  opponents?: string | null;
  jersey_color?: JerseyColor | null;
  home_score?: number | null;
  away_score?: number | null;
  created_at?: string;
}

export interface Attendance {
  id: string;
  event_id: string;
  player_id: string;
  filled_by: string;
  status: AttendanceStatus;
  created_at?: string;
}

export interface EventWithDetails extends Event {
  team?: Team;
  attendances?: (Attendance & { player?: Player })[];
}
