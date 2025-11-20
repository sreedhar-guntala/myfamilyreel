/*
# [Manual Admin Promotion]
This script manually promotes a single, specific user to the 'admin' role.

## Query Description:
This is a safe data update that targets a single user profile based on their email address. It changes their 'role' from its current value (e.g., 'guest' or 'member') to 'admin'. This operation is easily reversible and has no impact on other users or data structures.

## Metadata:
- Schema-Category: "Data"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table: public.profiles
- Column: role

## Security Implications:
- RLS Status: Enabled
- Policy Changes: No
- Auth Requirements: This script must be run by a user with sufficient privileges (like the database admin in the Supabase dashboard).

## Performance Impact:
- Indexes: Uses existing index on the email column for fast lookup.
- Triggers: No triggers are affected.
- Estimated Impact: Negligible performance impact.
*/

-- IMPORTANT: Please replace 'YOUR_EMAIL_HERE' with the actual email of the user you want to promote.
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'YOUR_EMAIL_HERE';
