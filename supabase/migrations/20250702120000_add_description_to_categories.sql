/*
# [Add Description to Albums]
This migration adds a 'description' field to the 'categories' table, which is used to store albums. This allows users to add descriptive text to their albums, enhancing the user experience.

## Query Description:
This is a non-destructive operation that adds a new column to the `categories` table. Existing data will not be affected. The new `description` column will be `NULL` for all existing albums until they are edited.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table Modified: `public.categories`
- Column Added: `description` (Type: `TEXT`)

## Security Implications:
- RLS Status: Unchanged. Existing RLS policies on `categories` will continue to function as before.
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible. Adding a nullable column is a fast metadata-only change in PostgreSQL.
*/

ALTER TABLE public.categories
ADD COLUMN IF NOT EXISTS description TEXT;
