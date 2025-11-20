/*
# [Function] handle_new_user: Grant Admin to First User

This migration updates the `handle_new_user` function, which is triggered when a new user signs up. The new logic checks if any profiles exist. If none exist, the first user to sign up is automatically assigned the 'admin' role. All subsequent users will be assigned the 'member' role. This ensures the first account created can manage the application.

## Query Description:
This operation modifies a database function. It is safe to run and will not affect existing user data, but it will change the role assignment for new users. If you have existing users, this change will only apply to users who sign up *after* this migration is applied. To ensure your first user becomes an admin, you must delete all existing users from the Auth section of your Supabase dashboard before signing up.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Medium"
- Requires-Backup: false
- Reversible: true (by reverting to the old function definition)

## Structure Details:
- Modifies: `public.handle_new_user()` function
- Affects: `auth.users` trigger (`on_auth_user_created`)
- Changes logic for `public.profiles` insertion.

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: This function is `SECURITY DEFINER` and runs with the privileges of the user that created it. It securely handles new user creation.

## Performance Impact:
- Indexes: None
- Triggers: The trigger logic is slightly modified but the performance impact is negligible (a single `count(*)` on an empty or small table).
- Estimated Impact: Low
*/

-- Drop the existing trigger and function to ensure a clean update
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create the new function to handle new user sign-ups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  user_count integer;
  new_user_role public.user_role;
BEGIN
  -- Check if any user exists in the profiles table
  SELECT count(*) INTO user_count FROM public.profiles;

  -- If no users exist, assign 'admin' role, otherwise 'member'
  IF user_count = 0 THEN
    new_user_role := 'admin';
  ELSE
    new_user_role := 'member';
  END IF;

  -- Insert the new profile with the determined role
  INSERT INTO public.profiles (id, full_name, avatar_url, role, email)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    new_user_role,
    new.email
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger on the auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Add a comment to the function for clarity
COMMENT ON FUNCTION public.handle_new_user() IS 'Handles new user creation. Assigns ''admin'' role to the first user and ''member'' to subsequent users.';
