// Hand-written to match supabase/migrations/0001_init_schema.sql.
// Once the Supabase project is live, regenerate with:
//   npx supabase gen types typescript --project-id <ref> > src/shared/types/database.ts

export type UserRole = 'visitor' | 'worker' | 'manager';
export type AttractionStatus = 'open' | 'closed' | 'paused' | 'emergency';
export type PermissionStatus = 'pending' | 'approved' | 'rejected';
export type QueueStatus = 'waiting' | 'boarded' | 'expired' | 'left';

export interface Database {
  public: {
    Tables: {
      parks: {
        Row: {
          id: string;
          slug: string;
          name: string;
          branding: Record<string, unknown>;
          closing_time: string;
          timezone: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['parks']['Row']> & { slug: string; name: string };
        Update: Partial<Database['public']['Tables']['parks']['Row']>;
        Relationships: [];
      };
      user_profiles: {
        Row: {
          id: string;
          park_id: string;
          role: UserRole;
          display_name: string;
          worker_test_id: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['user_profiles']['Row']> & {
          id: string;
          park_id: string;
          role: UserRole;
          display_name: string;
        };
        Update: Partial<Database['public']['Tables']['user_profiles']['Row']>;
        Relationships: [];
      };
      attractions: {
        Row: {
          id: string;
          park_id: string;
          name: string;
          capacity_per_round: number;
          status: AttractionStatus;
          access_gate_open: boolean;
          safety_bars_locked: boolean;
          emergency_mode: boolean;
          clearance_confirmed: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['attractions']['Row']> & { park_id: string; name: string };
        Update: Partial<Database['public']['Tables']['attractions']['Row']>;
        Relationships: [];
      };
      worker_attraction_permissions: {
        Row: {
          id: string;
          park_id: string;
          worker_id: string;
          attraction_id: string;
          status: PermissionStatus;
          requested_at: string;
          decided_at: string | null;
          decided_by: string | null;
        };
        Insert: Partial<Database['public']['Tables']['worker_attraction_permissions']['Row']> & {
          park_id: string;
          worker_id: string;
          attraction_id: string;
        };
        Update: Partial<Database['public']['Tables']['worker_attraction_permissions']['Row']>;
        Relationships: [];
      };
      queue_entries: {
        Row: {
          id: string;
          park_id: string;
          attraction_id: string;
          visitor_id: string;
          position: number;
          boarding_group: number | null;
          status: QueueStatus;
          joined_at: string;
          boarded_at: string | null;
          left_at: string | null;
        };
        Insert: Partial<Database['public']['Tables']['queue_entries']['Row']> & {
          park_id: string;
          attraction_id: string;
          visitor_id: string;
          position: number;
        };
        Update: Partial<Database['public']['Tables']['queue_entries']['Row']>;
        Relationships: [];
      };
      attraction_activity_log: {
        Row: {
          id: string;
          attraction_id: string;
          actor_id: string;
          action: string;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['attraction_activity_log']['Row']> & {
          attraction_id: string;
          actor_id: string;
          action: string;
        };
        Update: Partial<Database['public']['Tables']['attraction_activity_log']['Row']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      join_queue: {
        Args: { p_attraction_id: string };
        Returns: Database['public']['Tables']['queue_entries']['Row'];
      };
      advance_round: {
        Args: { p_attraction_id: string };
        Returns: void;
      };
      delete_all_queues: {
        Args: Record<PropertyKey, never>;
        Returns: void;
      };
      attraction_queue_counts: {
        Args: Record<PropertyKey, never>;
        Returns: { attraction_id: string; waiting_count: number }[];
      };
      set_ride_control: {
        Args: { p_attraction_id: string; p_field: string; p_value: boolean };
        Returns: void;
      };
    };
  };
}
