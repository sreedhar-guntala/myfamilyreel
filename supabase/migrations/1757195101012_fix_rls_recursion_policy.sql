/*
# [Fix] RLS Policy Infinite Recursion on Profiles

This migration fixes an infinite recursion error in the Row Level Security (RLS) policies for the `profiles` table. The error occurs because a policy was checking a user's role by selecting from the `profiles` table itself, creating a loop.

## Query Description:
This script introduces a `SECURITY DEFINER` function `get_my_role()` to safely retrieve the current user's role without triggering RLS policies. It then drops the old, problematic policies and recreates them using this new helper function. This resolves the recursion and ensures that permissions for viewing and managing user profiles work correctly. No data will be lost.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Medium"
- Requires-Backup: false
- Reversible: true (by dropping the new policies/function and restoring the old ones)

## Structure Details:
- **Function Created:** `public.get_my_role()`
- **Policies Dropped:** All existing policies on `public.profiles`.
- **Policies Created:** New, corrected policies for SELECT, UPDATE, and DELETE on `public.profiles`.

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: Policies are based on `auth.uid()` and the user's role. The use of `SECURITY DEFINER` is carefully scoped to a read-only function to prevent unintended side effects.

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible. The function call adds minimal overhead.
*/

-- Drop existing policies on profiles to avoid conflicts.
-- We use a DO block to handle cases where policies might not exist.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Admins can view all profiles.' AND polrelid = 'public.profiles'::regclass) THEN
    DROP POLICY "Admins can view all profiles." ON public.profiles;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Users can view their own profile.' AND polrelid = 'public.profiles'::regclass) THEN
    DROP POLICY "Users can view their own profile." ON public.profiles;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Users can update their own profile.' AND polrelid = 'public.profiles'::regclass) THEN
    DROP POLICY "Users can update their own profile." ON public.profiles;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Admins can manage all profiles.' AND polrelid = 'public.profiles'::regclass) THEN
    DROP POLICY "Admins can manage all profiles." ON public.profiles;
  END IF;
END;
$$;

-- Create a helper function to get the current user's role without recursion.
-- SECURITY DEFINER allows the function to bypass RLS to read the role.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
-- Set a secure search path to prevent hijacking.
SET search_path = public
AS $$
BEGIN
  -- Check if the user is authenticated
  IF auth.uid() IS NULL THEN
    RETURN 'guest';
  END IF;
  -- Return the role from the profiles table for the current user
  RETURN (SELECT role FROM public.profiles WHERE id = auth.uid());
END;
$$;

-- Grant execute permission to authenticated users.
GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;

-- Recreate policies using the helper function.

-- 1. Policy: Users can view their own profile.
CREATE POLICY "Users can view their own profile."
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- 2. Policy: Admins can view all profiles.
-- This now uses the non-recursive helper function.
CREATE POLICY "Admins can view all profiles."
ON public.profiles FOR SELECT
USING (public.get_my_role() = 'admin');

-- 3. Policy: Users can update their own profile.
CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 4. Policy: Admins can manage (update/delete) all profiles.
-- The function can be used for UPDATE and DELETE policies as well.
CREATE POLICY "Admins can manage all profiles."
ON public.profiles FOR ALL -- Covers INSERT, UPDATE, and DELETE
USING (public.get_my_role() = 'admin')
WITH CHECK (public.get_my_role() = 'admin');
