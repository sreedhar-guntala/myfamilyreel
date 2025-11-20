/*
# [Add Description to Categories]
Adds a new 'description' column to the 'categories' table to allow for more descriptive category information, as required by the new card design.

## Query Description: 
This operation adds a nullable TEXT column named 'description' to the 'public.categories' table. It is a non-destructive, structural change. Existing data will not be affected, and the new column will be NULL for all existing rows.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table Modified: public.categories
- Column Added: description (TEXT, NULLABLE)

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None added
- Triggers: None added
- Estimated Impact: Negligible. Adding a nullable column is a fast metadata-only change.
*/
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS description TEXT;
