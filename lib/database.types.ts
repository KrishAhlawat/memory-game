/**
 * Database types generated from Supabase schema
 * 
 * This file defines the TypeScript types for database tables.
 * In a real project, generate this with: supabase gen types typescript --local > lib/database.types.ts
 * 
 * For now, we manually define based on our schema
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      images: {
        Row: {
          id: string;
          owner: string | null;
          storage_path: string;
          file_name: string;
          width: number | null;
          height: number | null;
          file_size: number | null;
          mime_type: string | null;
          is_seed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner?: string | null;
          storage_path: string;
          file_name: string;
          width?: number | null;
          height?: number | null;
          file_size?: number | null;
          mime_type?: string | null;
          is_seed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner?: string | null;
          storage_path?: string;
          file_name?: string;
          width?: number | null;
          height?: number | null;
          file_size?: number | null;
          mime_type?: string | null;
          is_seed?: boolean;
          created_at?: string;
        };
      };
      games: {
        Row: {
          id: string;
          owner: string | null;
          name: string | null;
          board: Json;
          moves: number;
          elapsed_seconds: number;
          size: string;
          is_completed: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner?: string | null;
          name?: string | null;
          board: Json;
          moves?: number;
          elapsed_seconds?: number;
          size: string;
          is_completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner?: string | null;
          name?: string | null;
          board?: Json;
          moves?: number;
          elapsed_seconds?: number;
          size?: string;
          is_completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      game_events: {
        Row: {
          id: string;
          user_id: string | null;
          game_id: string | null;
          event_type: string;
          payload: Json | null;
          session_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          game_id?: string | null;
          event_type: string;
          payload?: Json | null;
          session_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          game_id?: string | null;
          event_type?: string;
          payload?: Json | null;
          session_id?: string | null;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
