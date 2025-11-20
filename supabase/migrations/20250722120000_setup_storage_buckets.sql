/*
  # [Operation] Setup Storage Buckets and Policies
  [This script creates the necessary storage buckets for media and avatars and sets up the security policies to control access.]

  ## Query Description: [This operation is structural and safe. It creates new storage containers ('buckets') and defines access rules. It does not affect any existing data. It is essential for enabling file uploads in the application.]

  ## Metadata:
  - Schema-Category: ["Structural"]
  - Impact-Level: ["Low"]
  - Requires-Backup: [false]
  - Reversible: [true]

  ## Structure Details:
  - Creates storage bucket: 'media-bucket'
  - Creates storage bucket: 'avatars'
  - Creates RLS policies for both buckets.

  ## Security Implications:
  - RLS Status: [Enabled]
  - Policy Changes: [Yes]
  - Auth Requirements: [Authenticated users for uploads, public for reads]

  ## Performance Impact:
  - Indexes: [N/A]
  - Triggers: [N/A]
  - Estimated Impact: [None]
*/

-- Create a bucket for media files with public read access.
-- This allows anyone to view the images and videos.
INSERT INTO storage.buckets (id, name, public)
VALUES ('media-bucket', 'media-bucket', true)
ON CONFLICT (id) DO NOTHING;

-- Create a bucket for user avatars with public read access.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies for 'media-bucket' to ensure a clean slate
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;
DROP POLICY IF EXISTS "Owners can update their own media" ON storage.objects;
DROP POLICY IF EXISTS "Owners can delete their own media" ON storage.objects;

-- Drop existing policies for 'avatars' to ensure a clean slate
DROP POLICY IF EXISTS "Authenticated users can upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Owners can delete their own avatar" ON storage.objects;

-- MEDIA BUCKET POLICIES
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'media-bucket');

CREATE POLICY "Anyone can view media"
ON storage.objects FOR SELECT
USING (bucket_id = 'media-bucket');

CREATE POLICY "Owners can update their own media"
ON storage.objects FOR UPDATE TO authenticated
USING (auth.uid() = owner_id AND bucket_id = 'media-bucket');

CREATE POLICY "Owners can delete their own media"
ON storage.objects FOR DELETE TO authenticated
USING (auth.uid() = owner_id AND bucket_id = 'media-bucket');

-- AVATARS BUCKET POLICIES
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Owners can update their own avatar"
ON storage.objects FOR UPDATE TO authenticated
USING (auth.uid() = owner_id AND bucket_id = 'avatars');

CREATE POLICY "Owners can delete their own avatar"
ON storage.objects FOR DELETE TO authenticated
USING (auth.uid() = owner_id AND bucket_id = 'avatars');
