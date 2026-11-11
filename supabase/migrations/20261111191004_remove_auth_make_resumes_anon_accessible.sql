/*
# Remove auth requirement — make resumes table fully accessible to anon

## Context
The app is being converted from a multi-user (auth-required) app to a
single-tenant no-auth app. The login screen is being removed and the
"Entrar na plataforma" button will go directly to the dashboard.

## Changes
1. Drops all auth-based ownership policies on `resumes` (select_own, insert_own,
   update_own, delete_own, admin_* policies).
2. Creates new anon+authenticated policies allowing full CRUD on `resumes`.
3. Keeps the existing public share-by-id read working (subsumed by the new
   broad SELECT policy).
4. Grants CRUD to `anon` and `authenticated` on `resumes`.
5. Makes `user_id` column nullable (existing rows may have it set; new rows
   won't since there's no auth session).

## Security
- This is a single-tenant app with no sign-in. All data is intentionally
  public/shared. `USING (true)` is acceptable here per the no-auth pattern.
- Admin tables (admins, admin_logs) and their policies are left in place but
  will no longer be reachable from the frontend since auth is removed.
*/

-- ── resumes table: replace ownership policies with anon-accessible ones ──

-- Drop all existing policies on resumes
DROP POLICY IF EXISTS "select_own_resumes" ON resumes;
DROP POLICY IF EXISTS "insert_own_resumes" ON resumes;
DROP POLICY IF EXISTS "update_own_resumes" ON resumes;
DROP POLICY IF EXISTS "delete_own_resumes" ON resumes;
DROP POLICY IF EXISTS "admin_select_all_resumes" ON resumes;
DROP POLICY IF EXISTS "admin_update_any_resume" ON resumes;
DROP POLICY IF EXISTS "admin_delete_any_resume" ON resumes;
DROP POLICY IF EXISTS "public_read_by_share_id" ON resumes;
DROP POLICY IF EXISTS "public_share_read" ON resumes;

-- Allow anon + authenticated to SELECT all resumes (single-tenant, no auth)
DROP POLICY IF EXISTS "anon_select_resumes" ON resumes;
CREATE POLICY "anon_select_resumes"
  ON resumes FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow anon + authenticated to INSERT
DROP POLICY IF EXISTS "anon_insert_resumes" ON resumes;
CREATE POLICY "anon_insert_resumes"
  ON resumes FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anon + authenticated to UPDATE
DROP POLICY IF EXISTS "anon_update_resumes" ON resumes;
CREATE POLICY "anon_update_resumes"
  ON resumes FOR UPDATE
  TO anon, authenticated
  USING (true) WITH CHECK (true);

-- Allow anon + authenticated to DELETE
DROP POLICY IF EXISTS "anon_delete_resumes" ON resumes;
CREATE POLICY "anon_delete_resumes"
  ON resumes FOR DELETE
  TO anon, authenticated
  USING (true);

-- Ensure grants cover anon
GRANT SELECT, INSERT, UPDATE, DELETE ON resumes TO anon, authenticated;

-- Make user_id nullable (new rows won't have an auth session)
ALTER TABLE resumes ALTER COLUMN user_id DROP NOT NULL;
