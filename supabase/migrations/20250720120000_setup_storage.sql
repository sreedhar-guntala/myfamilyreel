/*
  # Setup Supabase Storage Buckets and Policies
  This script ensures that the necessary storage buckets ('media-bucket' and 'avatars') exist and have the correct security policies applied. This is essential for handling file uploads for both memories and user profile pictures.

  ## Query Description: 
  This operation is safe to run multiple times. It checks for the existence of buckets and policies before creating them, preventing errors on re-runs. It configures public read access for media so family members can view memories, while restricting uploads and deletions to the rightful owners.

  ## Metadata:
  - Schema-Category: "Structural"
  - Impact-Level: "Low"
  - Requires-Backup: false
  - Reversible: true

  ## Structure Details:
  - Creates storage bucket: 'media-bucket'
  - Creates storage bucket: 'avatars'
  - Creates RLS policies on 'storage.objects' for both buckets.

  ## Security Implications:
  - RLS Status: Enabled
  - Policy Changes: Yes
  - Auth Requirements: Policies are based on `auth.uid()` and `auth.role()`.
  
  ## Performance Impact:
  - Indexes: None
  - Triggers: None
  - Estimated Impact: Negligible. This is a one-time setup.
*/

-- 1. Create media-bucket for photos and videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('media-bucket', 'media-bucket', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Create avatars bucket for user profile pictures
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Policies for media-bucket
-- Allow public read access to all files in media-bucket
DROP POLICY IF EXISTS "public_read_access" ON storage.objects;
CREATE POLICY "public_read_access" ON storage.objects
FOR SELECT USING (bucket_id = 'media-bucket');

-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "authenticated_upload" ON storage.objects;
CREATE POLICY "authenticated_upload" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'media-bucket' AND auth.role() = 'authenticated');

-- Allow owners to update or delete their own files
DROP POLICY IF EXISTS "owner_access" ON storage.objects;
CREATE POLICY "owner_access" ON storage.objects
FOR UPDATE, DELETE USING (bucket_id = 'media-bucket' AND auth.uid() = owner);


-- 4. Policies for avatars bucket
-- Allow public read access
DROP POLICY IF EXISTS "public_avatar_read_access" ON storage.objects;
CREATE POLICY "public_avatar_read_access" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Allow authenticated users to upload/update their own avatar
DROP POLICY IF EXISTS "owner_avatar_access" ON storage.objects;
CREATE POLICY "owner_avatar_access" ON storage.objects
FOR INSERT, UPDATE WITH CHECK (bucket_id = 'avatars' AND auth.uid() = owner);
