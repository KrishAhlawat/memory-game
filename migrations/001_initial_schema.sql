-- Migration: Initial Schema Setup for Memory Puzzle Game
-- Description: Creates profiles, games, images, and game_events tables with RLS policies
-- Version: 001
-- Date: 2025-01-21

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- PROFILES TABLE
-- =============================================================================
-- Stores user profile information (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS profiles_username_idx ON public.profiles(username);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- =============================================================================
-- IMAGES TABLE
-- =============================================================================
-- Stores user-uploaded and seeded images for game tiles
CREATE TABLE IF NOT EXISTS public.images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  storage_path TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  mime_type TEXT,
  is_seed BOOLEAN DEFAULT FALSE, -- Marks system-seeded images
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS images_owner_idx ON public.images(owner);
CREATE INDEX IF NOT EXISTS images_is_seed_idx ON public.images(is_seed);
CREATE INDEX IF NOT EXISTS images_created_at_idx ON public.images(created_at DESC);

-- Enable RLS
ALTER TABLE public.images ENABLE ROW LEVEL SECURITY;

-- RLS Policies for images
CREATE POLICY "Anyone can view seed images"
  ON public.images FOR SELECT
  USING (is_seed = TRUE);

CREATE POLICY "Authenticated users can view their own images"
  ON public.images FOR SELECT
  USING (auth.uid() = owner);

CREATE POLICY "Authenticated users can insert their own images"
  ON public.images FOR INSERT
  WITH CHECK (auth.uid() = owner);

CREATE POLICY "Users can delete their own images"
  ON public.images FOR DELETE
  USING (auth.uid() = owner);

-- =============================================================================
-- GAMES TABLE
-- =============================================================================
-- Stores saved game states for users
CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  board JSONB NOT NULL, -- Serialized game board state
  moves INTEGER DEFAULT 0 NOT NULL,
  elapsed_seconds INTEGER DEFAULT 0 NOT NULL,
  size TEXT NOT NULL CHECK (size IN ('4x4', '6x6')),
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS games_owner_idx ON public.games(owner);
CREATE INDEX IF NOT EXISTS games_created_at_idx ON public.games(created_at DESC);
CREATE INDEX IF NOT EXISTS games_is_completed_idx ON public.games(is_completed);

-- Enable RLS
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

-- RLS Policies for games
CREATE POLICY "Users can view their own games"
  ON public.games FOR SELECT
  USING (auth.uid() = owner);

CREATE POLICY "Users can insert their own games"
  ON public.games FOR INSERT
  WITH CHECK (auth.uid() = owner);

CREATE POLICY "Users can update their own games"
  ON public.games FOR UPDATE
  USING (auth.uid() = owner);

CREATE POLICY "Users can delete their own games"
  ON public.games FOR DELETE
  USING (auth.uid() = owner);

-- Allow anonymous users to create games (optional - store with NULL owner)
-- Uncomment if you want to allow anonymous game saves
-- CREATE POLICY "Anonymous users can insert games"
--   ON public.games FOR INSERT
--   WITH CHECK (owner IS NULL);

-- =============================================================================
-- GAME_EVENTS TABLE
-- =============================================================================
-- Analytics table for tracking game events
CREATE TABLE IF NOT EXISTS public.game_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'game_started',
    'game_completed',
    'game_saved',
    'game_resumed',
    'tile_flip',
    'match_found',
    'image_uploaded'
  )),
  payload JSONB, -- Flexible event data
  session_id TEXT, -- Track multiple plays in same session
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for analytics queries
CREATE INDEX IF NOT EXISTS game_events_user_id_idx ON public.game_events(user_id);
CREATE INDEX IF NOT EXISTS game_events_game_id_idx ON public.game_events(game_id);
CREATE INDEX IF NOT EXISTS game_events_event_type_idx ON public.game_events(event_type);
CREATE INDEX IF NOT EXISTS game_events_created_at_idx ON public.game_events(created_at DESC);

-- Enable RLS
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for game_events
CREATE POLICY "Users can view their own events"
  ON public.game_events FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own events"
  ON public.game_events FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_games
  BEFORE UPDATE ON public.games
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- STORAGE BUCKETS (Run these in Supabase Dashboard or via API)
-- =============================================================================
-- Note: Storage buckets must be created via Supabase Dashboard or API
-- Instructions:
-- 1. Go to Storage in Supabase Dashboard
-- 2. Create bucket named: 'game-images'
-- 3. Set to Public or use the RLS policies below

-- RLS Policies for Storage (apply in Supabase Dashboard)
-- Bucket: game-images
-- 
-- SELECT policy: "Public images are viewable"
--   USING ((bucket_id = 'game-images'::text))
-- 
-- INSERT policy: "Authenticated users can upload"
--   WITH CHECK ((bucket_id = 'game-images'::text) AND (auth.role() = 'authenticated'::text))
-- 
-- UPDATE policy: "Users can update their own images"
--   USING ((bucket_id = 'game-images'::text) AND (auth.uid()::text = (storage.foldername(name))[1]))
-- 
-- DELETE policy: "Users can delete their own images"
--   USING ((bucket_id = 'game-images'::text) AND (auth.uid()::text = (storage.foldername(name))[1]))

-- =============================================================================
-- SEED DATA (Optional - some demo images metadata)
-- =============================================================================
-- Run the seed script separately: npm run seed

COMMENT ON TABLE public.profiles IS 'User profile information extending auth.users';
COMMENT ON TABLE public.images IS 'Metadata for uploaded and seeded game images';
COMMENT ON TABLE public.games IS 'Saved game states with board configuration';
COMMENT ON TABLE public.game_events IS 'Analytics events for game interactions';
