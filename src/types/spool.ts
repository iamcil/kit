export type UserRole = "user" | "admin";

export type MediaType = "movie" | "tv";

export type TrackingStatus =
  | "Watching"
  | "Completed"
  | "Paused"
  | "Plan to Watch"
  | "Dropped";

export interface CastMember {
  name: string;
  character: string;
}

export interface Media {
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  genres: string[];
  vote_average: number;
  runtime: number | null;
  number_of_seasons: number | null;
  number_of_episodes: number | null;
  cast: CastMember[];
}

export interface UserEntry {
  id: string;
  user_id: string;
  tmdb_id: number;
  status: TrackingStatus;
  user_rating: number | null;
  progress: number;
  current_season: number;
  rewatch_count: number;
  notes: string;
  is_favorite: boolean;
  updated_at: string;
}

export interface ActivityLogItem {
  id: string;
  user_id: string;
  tmdb_id: number | null;
  media_title: string | null;
  action: string;
  detail: string;
  created_at: string;
}

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  is_protected: boolean;
  activity_logging_enabled: boolean;
  created_at: string;
}

export type AppPage =
  | "home"
  | "browse"
  | "profile"
  | "keybinds"
  | "settings"
  | "admin-users"
  | "admin-entries";
