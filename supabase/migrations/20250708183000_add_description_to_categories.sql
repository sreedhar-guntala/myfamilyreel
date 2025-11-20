/*
# [ADD_COLUMN] Add description to categories table
This migration adds a `description` column to the `public.categories` table to store optional descriptive text for each album.

## Query Description: 
This operation safely adds a new `description` column of type `TEXT` to the `categories` table. It will only add the column if it does not already exist, making the script safe to re-run. Existing data will not be affected.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table: `public.categories`
- Column Added: `description` (TEXT, NULLABLE)

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible. Adding a nullable column is a fast metadata-only change in PostgreSQL.
*/

ALTER TABLE public.categories
ADD COLUMN IF NOT EXISTS description TEXT;
