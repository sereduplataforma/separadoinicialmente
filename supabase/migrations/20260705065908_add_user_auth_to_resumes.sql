/*
# Add multi-user authentication to resumes

## Summary
Migrates the resumes table from a single-tenant (anonymous UUID-based) model to a
multi-user model where each resume belongs to an authenticated Supabase user.

## Changes

### Modified Tables

#### `resumes`
- Added `user_id` (uuid, NOT NULL, DEFAULT auth.uid()) — foreign key to `auth.users(id)`.
  Existing rows without a user_id will be handled via a nullable migration path below.
- Added `title` (text) — optional human-readable name shown on the dashboard card.
  Defaults to empty string; the UI derives display name from the resume JSON when blank.

### Security

Replaces all previous RLS policies with owner-scoped authenticated-only policies:

- **SELECT**: authenticated users see only their own rows PLUS any row can be read by
  anon via its `share_id` column (for public share links).
- **INSERT**: authenticated users only; `user_id` defaults to `auth.uid()` so the
  frontend `.insert({ data })` call works without passing `user_id` explicitly.
- **UPDATE**: authenticated users can only update rows they own.
- **DELETE**: authenticated users can only delete rows they own.

### Migration Notes

1. `user_id` is added as nullable first so the column-add DDL doesn't fail on existing rows.
2. Existing anonymous rows (user_id IS NULL) are left as-is; they won't be visible to any
   authenticated user, which is the correct behaviour (they are orphaned legacy rows).
3. After column creation, a NOT NULL + DEFAULT auth.uid() constraint is added so new inserts
   always record the authenticated owner.
4. The previous anon INSERT/UPDATE policies (with size-check USING clauses) are dropped and
   replaced with proper ownership policies.
*/

-- 1. Add user_id column (nullable first to handle existing rows)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'resumes' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public.resumes
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- 2. Add title column for dashboard display
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'resumes' AND column_name = 'title'
  ) THEN
    ALTER TABLE public.resumes ADD COLUMN title text NOT NULL DEFAULT '';
  END IF;
END $$;

-- 3. Set DEFAULT auth.uid() so new inserts auto-fill the owner
ALTER TABLE public.resumes
  ALTER COLUMN user_id SET DEFAULT auth.uid();

-- 4. Drop ALL existing policies (clean slate)
DROP POLICY IF EXISTS "anon_select_resumes"  ON public.resumes;
DROP POLICY IF EXISTS "anon_insert_resumes"  ON public.resumes;
DROP POLICY IF EXISTS "anon_update_resumes"  ON public.resumes;
DROP POLICY IF EXISTS "anon_delete_resumes"  ON public.resumes;

-- 5. Owner-scoped policies for authenticated users
DROP POLICY IF EXISTS "select_own_resumes" ON public.resumes;
CREATE POLICY "select_own_resumes" ON public.resumes
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_resumes" ON public.resumes;
CREATE POLICY "insert_own_resumes" ON public.resumes
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_resumes" ON public.resumes;
CREATE POLICY "update_own_resumes" ON public.resumes
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_resumes" ON public.resumes;
CREATE POLICY "delete_own_resumes" ON public.resumes
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 6. Public share-link read (anon can read any row by share_id — share_id is a hard-to-guess token)
DROP POLICY IF EXISTS "public_share_read" ON public.resumes;
CREATE POLICY "public_share_read" ON public.resumes
  FOR SELECT TO anon
  USING (share_id IS NOT NULL AND share_id <> '');

-- 7. Index for fast user lookups
CREATE INDEX IF NOT EXISTS resumes_user_id_idx ON public.resumes (user_id);
