/*
# [Fix Migration Idempotency]
This script corrects the previous migration by making it idempotent. This means it can be run multiple times without causing errors. It checks for the existence of types, tables, and other database objects before creating them.

## Query Description: [This script ensures the database schema is correctly set up for the FamilyReel application. It creates types, tables, storage buckets, and security policies. By using "IF NOT EXISTS" and "CREATE OR REPLACE", it avoids errors if parts of the schema already exist, making it safe to re-run. No data will be lost by running this script.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [false]

## Structure Details:
- Types: user_role, media_type
- Tables: profiles, categories, media
- Functions: handle_new_user
- Triggers: on_auth_user_created
- Storage Buckets: avatars, media-bucket
- RLS Policies: Full setup for all tables and storage.

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [Yes]
- Auth Requirements: [Policies are based on 'authenticated' and 'service_role' roles, and user ownership (owner_id).]

## Performance Impact:
- Indexes: [Primary keys and Foreign keys are indexed by default.]
- Triggers: [Adds a trigger to `auth.users` for profile creation.]
- Estimated Impact: [Low. The trigger on user creation is lightweight.]
*/

-- ========= TYPES =========
-- Create custom types only if they don't exist to prevent errors on re-runs.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE public.user_role AS ENUM ('admin', 'member', 'guest');
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'media_type') THEN
        CREATE TYPE public.media_type AS ENUM ('photo', 'video');
    END IF;
END$$;


-- ========= TABLES =========
-- Create tables only if they don't exist.
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  updated_at timestamptz,
  full_name varchar,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'guest',
  email varchar NOT NULL UNIQUE
);
COMMENT ON TABLE public.profiles IS 'Stores public user profile information.';

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid NOT NULL PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name varchar NOT NULL,
  icon varchar NOT NULL DEFAULT 'FolderOpen',
  color varchar NOT NULL DEFAULT '#808080',
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid()
);
COMMENT ON TABLE public.categories IS 'Manages media categories, allowing for nested structures.';

CREATE TABLE IF NOT EXISTS public.media (
  id uuid NOT NULL PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  description text,
  type public.media_type NOT NULL,
  url text NOT NULL,
  thumbnail text,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  tags text[],
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  size int,
  likes int NOT NULL DEFAULT 0,
  liked_by uuid[] DEFAULT '{}',
  comments jsonb DEFAULT '[]',
  fingerprint text UNIQUE
);
COMMENT ON TABLE public.media IS 'Stores all media items like photos and videos.';


-- ========= STORAGE =========
-- Insert storage buckets if they don't already exist.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (name) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('media-bucket', 'media-bucket', true, 536870912, ARRAY['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/quicktime', 'video/x-matroska'])
ON CONFLICT (name) DO NOTHING;


-- ========= TRIGGERS & FUNCTIONS =========
-- Function to create a profile when a new user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    'guest' -- All new users start as guests
  );
  RETURN new;
END;
$$;

-- Trigger to call the function on new user creation.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ========= RLS POLICIES =========
-- Enable RLS for all tables.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;

-- Drop existing policies before creating new ones to ensure the latest version is applied.
-- PROFILES Table Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
CREATE POLICY "Users can insert their own profile." ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;
CREATE POLICY "Users can update their own profile." ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can manage all profiles." ON public.profiles;
CREATE POLICY "Admins can manage all profiles." ON public.profiles
  FOR ALL USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- CATEGORIES Table Policies
DROP POLICY IF EXISTS "Authenticated users can view all categories." ON public.categories;
CREATE POLICY "Authenticated users can view all categories." ON public.categories
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can create categories." ON public.categories;
CREATE POLICY "Admins can create categories." ON public.categories
  FOR INSERT WITH CHECK (((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin') AND owner_id = auth.uid());

DROP POLICY IF EXISTS "Admins can update categories." ON public.categories;
CREATE POLICY "Admins can update categories." ON public.categories
  FOR UPDATE USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Admins can delete categories." ON public.categories;
CREATE POLICY "Admins can delete categories." ON public.categories
  FOR DELETE USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- MEDIA Table Policies
DROP POLICY IF EXISTS "Authenticated users can view all media." ON public.media;
CREATE POLICY "Authenticated users can view all media." ON public.media
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Members and admins can upload media." ON public.media;
CREATE POLICY "Members and admins can upload media." ON public.media
  FOR INSERT WITH CHECK (((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'member')) AND owner_id = auth.uid());

DROP POLICY IF EXISTS "Owners or admins can update media." ON public.media;
CREATE POLICY "Owners or admins can update media." ON public.media
  FOR UPDATE USING (owner_id = auth.uid() OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Owners or admins can delete media." ON public.media;
CREATE POLICY "Owners or admins can delete media." ON public.media
  FOR DELETE USING (owner_id = auth.uid() OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- STORAGE Policies
-- AVATARS Bucket
DROP POLICY IF EXISTS "Allow public read access to avatars" ON storage.objects;
CREATE POLICY "Allow public read access to avatars" ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Allow authenticated users to upload avatars" ON storage.objects;
CREATE POLICY "Allow authenticated users to upload avatars" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow users to update their own avatar" ON storage.objects;
CREATE POLICY "Allow users to update their own avatar" ON storage.objects FOR UPDATE
  USING (auth.uid() = owner) WITH CHECK (bucket_id = 'avatars');

-- MEDIA-BUCKET Bucket
DROP POLICY IF EXISTS "Allow authenticated read access to media" ON storage.objects;
CREATE POLICY "Allow authenticated read access to media" ON storage.objects FOR SELECT
  USING (bucket_id = 'media-bucket' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow members and admins to upload media" ON storage.objects;
CREATE POLICY "Allow members and admins to upload media" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media-bucket' AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'member'));

DROP POLICY IF EXISTS "Allow owners or admins to delete media" ON storage.objects;
CREATE POLICY "Allow owners or admins to delete media" ON storage.objects FOR DELETE
  USING (bucket_id = 'media-bucket' AND (auth.uid() = owner OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'));
