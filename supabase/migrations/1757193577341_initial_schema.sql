/*
# [Initial Schema Setup for FamilyReel]
This migration sets up the complete initial database schema for the FamilyReel application. It includes tables for user profiles, media, and categories, along with necessary types, storage buckets, access policies, and a trigger to automatically create user profiles upon sign-up.

## Query Description: [This script is foundational and should be run on a new or empty project. It creates all necessary database objects for the application to function. It enables Row Level Security on all tables to ensure data privacy and proper access control based on user roles.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["High"]
- Requires-Backup: [true]
- Reversible: [false]

## Structure Details:
- Tables Created: `profiles`, `categories`, `media`
- Types Created: `user_role`, `media_type`
- Functions Created: `handle_new_user`
- Triggers Created: `on_auth_user_created` on `auth.users`
- Storage Buckets Created: `avatars`, `media-bucket`

## Security Implications:
- RLS Status: [Enabled] on all new tables.
- Policy Changes: [Yes] - New policies are created for all tables.
- Auth Requirements: [Relies on Supabase Auth `auth.uid()`]

## Performance Impact:
- Indexes: [Primary keys and foreign keys are indexed by default.]
- Triggers: [Adds one trigger on `auth.users` table for new user profile creation.]
- Estimated Impact: [Low impact on a new project. The trigger is lightweight.]
*/

-- 1. Create custom types
CREATE TYPE public.user_role AS ENUM ('admin', 'member', 'guest');
CREATE TYPE public.media_type AS ENUM ('photo', 'video');

-- 2. Create Profiles Table
CREATE TABLE public.profiles (
  id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at timestamptz,
  full_name character varying,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'guest',
  email character varying NOT NULL UNIQUE
);
COMMENT ON TABLE public.profiles IS 'Stores public user profile information.';

-- 3. Create Categories Table
CREATE TABLE public.categories (
  id uuid NOT NULL PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name character varying NOT NULL,
  icon character varying NOT NULL DEFAULT 'FolderOpen',
  color character varying NOT NULL DEFAULT '#808080',
  parent_id uuid REFERENCES public.categories(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid()
);
COMMENT ON TABLE public.categories IS 'Manages media categories, allowing for nested structures.';

-- 4. Create Media Table
CREATE TABLE public.media (
  id uuid NOT NULL PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  description text,
  type public.media_type NOT NULL,
  url text NOT NULL,
  thumbnail text,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  tags text[],
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  size integer,
  likes integer NOT NULL DEFAULT 0,
  liked_by uuid[],
  comments jsonb DEFAULT '[]'::jsonb,
  fingerprint text
);
COMMENT ON TABLE public.media IS 'Stores all media items like photos and videos.';

-- 5. Create Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 5242880, '{"image/*"}'), -- 5MB limit
  ('media-bucket', 'media-bucket', true, 1073741824, '{"image/*", "video/*"}') -- 1GB limit
ON CONFLICT (id) DO NOTHING;

-- 6. Set up Profile Creation Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email,
    'guest' -- All new signups start as guests
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 7. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;

-- 8. Create RLS Policies

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view their own profile." ON public.profiles;
CREATE POLICY "Users can view their own profile."
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can view all profiles." ON public.profiles;
CREATE POLICY "Admins can view all profiles."
  ON public.profiles FOR SELECT
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;
CREATE POLICY "Users can update their own profile."
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can update any profile." ON public.profiles;
CREATE POLICY "Admins can update any profile."
  ON public.profiles FOR UPDATE
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  );

-- Categories Policies
DROP POLICY IF EXISTS "Authenticated users can view all categories." ON public.categories;
CREATE POLICY "Authenticated users can view all categories."
  ON public.categories FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins and Members can create categories." ON public.categories;
CREATE POLICY "Admins and Members can create categories."
  ON public.categories FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'member')
  );

DROP POLICY IF EXISTS "Owners can update their own categories." ON public.categories;
CREATE POLICY "Owners can update their own categories."
  ON public.categories FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can delete their own empty categories." ON public.categories;
CREATE POLICY "Owners can delete their own empty categories."
  ON public.categories FOR DELETE
  USING (
    auth.uid() = owner_id AND
    NOT EXISTS (SELECT 1 FROM public.media WHERE category_id = categories.id)
  );

-- Media Policies
DROP POLICY IF EXISTS "Authenticated users can view all media." ON public.media;
CREATE POLICY "Authenticated users can view all media."
  ON public.media FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins and Members can upload media." ON public.media;
CREATE POLICY "Admins and Members can upload media."
  ON public.media FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'member')
  );

DROP POLICY IF EXISTS "Owners can update their own media." ON public.media;
CREATE POLICY "Owners can update their own media."
  ON public.media FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners and Admins can delete media." ON public.media;
CREATE POLICY "Owners and Admins can delete media."
  ON public.media FOR DELETE
  USING (
    auth.uid() = owner_id OR
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  );

-- Storage Policies
DROP POLICY IF EXISTS "Avatar images are publicly accessible." ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible."
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Anyone can upload an avatar." ON storage.objects;
CREATE POLICY "Anyone can upload an avatar."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can update their own avatar." ON storage.objects;
CREATE POLICY "Users can update their own avatar."
  ON storage.objects FOR UPDATE
  USING (auth.uid() = owner)
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Media files are publicly accessible." ON storage.objects;
CREATE POLICY "Media files are publicly accessible."
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media-bucket');

DROP POLICY IF EXISTS "Authenticated users can upload media." ON storage.objects;
CREATE POLICY "Authenticated users can upload media."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media-bucket' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Owners can update their own media files." ON storage.objects;
CREATE POLICY "Owners can update their own media files."
  ON storage.objects FOR UPDATE
  USING (auth.uid() = owner)
  WITH CHECK (bucket_id = 'media-bucket');

DROP POLICY IF EXISTS "Owners can delete their own media files." ON storage.objects;
CREATE POLICY "Owners can delete their own media files."
  ON storage.objects FOR DELETE
  USING (auth.uid() = owner)
  WITH CHECK (bucket_id = 'media-bucket');
