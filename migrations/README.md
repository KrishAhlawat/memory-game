# Supabase Migrations

This directory contains SQL migration files for setting up the Memory Puzzle Game database schema.

## How to Apply Migrations

### Option 1: Supabase Dashboard (Recommended for Initial Setup)

1. Go to your Supabase project: https://app.supabase.com
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy and paste the contents of `001_initial_schema.sql`
5. Run the query

### Option 2: Supabase CLI

```powershell
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Apply migrations
supabase db push
```

### Option 3: Direct PostgreSQL Connection

```powershell
# Get connection string from Supabase Dashboard > Settings > Database
psql "postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres" -f migrations/001_initial_schema.sql
```

## Migration Files

- `001_initial_schema.sql` - Initial database schema with:
  - `profiles` table (user profiles)
  - `images` table (uploaded images metadata)
  - `games` table (saved game states)
  - `game_events` table (analytics)
  - Row Level Security (RLS) policies
  - Triggers for automatic timestamps
  - Indexes for performance

## Post-Migration Steps

After running the migration, you need to create the Storage bucket:

1. Go to **Storage** in Supabase Dashboard
2. Click **New bucket**
3. Name: `game-images`
4. Set to **Public** bucket (or apply custom RLS policies as documented in migration file)
5. Configure allowed MIME types: `image/png`, `image/jpeg`, `image/webp`
6. Set max file size: 5MB

## Verifying the Migration

Run these queries in SQL Editor to verify:

```sql
-- Check tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public';

-- Verify policies
SELECT tablename, policyname FROM pg_policies 
WHERE schemaname = 'public';
```

## Rolling Back (if needed)

To drop all tables (WARNING: This deletes all data):

```sql
DROP TABLE IF EXISTS public.game_events CASCADE;
DROP TABLE IF EXISTS public.games CASCADE;
DROP TABLE IF EXISTS public.images CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
```
