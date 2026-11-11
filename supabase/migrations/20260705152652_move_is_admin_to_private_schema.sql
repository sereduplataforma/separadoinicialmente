/*
# Move is_admin() from public to private schema

## Problem
public.is_admin() is flagged by the security scanner because it is callable by
the `authenticated` role via /rest/v1/rpc/is_admin (PostgREST only exposes the
public schema).

## Solution
Move the function to a `private` schema that PostgREST does not expose. The
database engine can still call private.is_admin() from RLS policy expressions
(those execute inside the engine, not via REST). The authenticated role still
needs EXECUTE on private.is_admin() so the RLS checks work correctly.

## Changes
1. Create `private` schema
2. Create private.is_admin() (same logic as the public version)
3. Grant EXECUTE to authenticated (engine-only; not REST-callable)
4. Recreate all RLS policies that referenced public.is_admin()
5. Drop public.is_admin()
*/

-- ── 1. Private schema ─────────────────────────────────────────────────────────
CREATE SCHEMA IF NOT EXISTS private;

-- ── 2. private.is_admin() ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admins
    WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
$$;

-- ── 3. Grant EXECUTE to authenticated (required for RLS policy evaluation) ────
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;

-- ── 4. Recreate all RLS policies that referenced public.is_admin() ────────────

-- admins table
DROP POLICY IF EXISTS "admins_select_self" ON public.admins;
CREATE POLICY "admins_select_self" ON public.admins
  FOR SELECT TO authenticated
  USING (private.is_admin());

-- resumes table
DROP POLICY IF EXISTS "admin_select_all_resumes" ON public.resumes;
CREATE POLICY "admin_select_all_resumes" ON public.resumes
  FOR SELECT TO authenticated
  USING (private.is_admin());

DROP POLICY IF EXISTS "admin_delete_any_resume" ON public.resumes;
CREATE POLICY "admin_delete_any_resume" ON public.resumes
  FOR DELETE TO authenticated
  USING (private.is_admin());

DROP POLICY IF EXISTS "admin_update_any_resume" ON public.resumes;
CREATE POLICY "admin_update_any_resume" ON public.resumes
  FOR UPDATE TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- admin_logs table
DROP POLICY IF EXISTS "admins_select_logs" ON public.admin_logs;
CREATE POLICY "admins_select_logs" ON public.admin_logs
  FOR SELECT TO authenticated USING (private.is_admin());

DROP POLICY IF EXISTS "admins_insert_logs" ON public.admin_logs;
CREATE POLICY "admins_insert_logs" ON public.admin_logs
  FOR INSERT TO authenticated WITH CHECK (private.is_admin());

-- ── 5. Drop public.is_admin() (no longer needed; not REST-accessible anyway) ──
DROP FUNCTION IF EXISTS public.is_admin();
