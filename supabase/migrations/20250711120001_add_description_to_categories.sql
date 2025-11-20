/*
  # [Schema Update] Add Description to Categories Table
  This migration adds a 'description' column to the 'categories' table to store optional descriptive text for each album.

  ## Query Description: 
  This operation alters the 'categories' table structure by adding a new text column. It is a non-destructive change and will not affect existing data. All existing albums will have a NULL value for this new column until updated.

  ## Metadata:
  - Schema-Category: "Structural"
  - Impact-Level: "Low"
  - Requires-Backup: false
  - Reversible: true

  ## Structure Details:
  - Table: public.categories
  - Column Added: description (TEXT)

  ## Security Implications:
  - RLS Status: Unchanged
  - Policy Changes: No
  - Auth Requirements: None

  ## Performance Impact:
  - Indexes: None added
  - Triggers: None added
  - Estimated Impact: Negligible. Adding a nullable column with no default value is a fast metadata-only change in PostgreSQL.
*/

ALTER TABLE public.categories
ADD COLUMN IF NOT EXISTS description TEXT;
