/*
# [Manual Admin Promotion]
This script manually promotes a specific user to the 'admin' role. This is a one-time fix to ensure you have an administrator account.

## Query Description: [This operation directly modifies the 'profiles' table to change a user's role from 'guest' to 'admin'. It targets a single user based on their email address. This is a safe operation as it only affects one record and does not risk data loss. Ensure the email address is correct before running.]

## Metadata:
- Schema-Category: ["Data"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Table: public.profiles
- Column: role
- Action: UPDATE

## Security Implications:
- RLS Status: [Affected by change]
- Policy Changes: [No]
- Auth Requirements: [This grants the user admin privileges, allowing them to bypass some RLS policies and access admin-only features.]

## Performance Impact:
- Indexes: [Uses indexed email for lookup]
- Triggers: [No triggers fired by this update]
- Estimated Impact: [Negligible performance impact.]
*/

-- Promote the user 'sreenaths29@gmail.com' to 'admin'
-- This ensures that the specified user has the necessary administrative privileges.
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'sreenaths29@gmail.com';
