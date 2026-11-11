/*
# Admin Panel — Admins Table, Helper Functions, and RLS Policies

## Summary
Creates the infrastructure for an admin panel: an `admins` table, helper functions
to check admin status and retrieve platform-wide data, and additional RLS policies
on the resumes table so admins can read and delete any resume.

## New Tables
### `admins`
- `email` (text, primary key) — email of a user who has admin access.

## New Functions (SECURITY DEFINER)
### `is_admin()` — returns true if the caller's email is in the admins table.
### `admin_get_all_resumes()` — returns all resumes with owner emails (admin only).
### `admin_get_stats()` — returns platform stats JSON (admin only).

## New Policies on `resumes`
- `admin_select_all_resumes` — admins can SELECT any row.
- `admin_delete_any_resume`  — admins can DELETE any row.

## Security
All SECURITY DEFINER functions set search_path = public to prevent injection.
is_admin() resolves email from auth.users (authoritative), not the JWT claim.
*/

-- ── 1. Admins table (no policies yet — is_admin() doesn't exist yet) ──────────
CREATE TABLE IF NOT EXISTS public.admins (
  email text PRIMARY KEY
);

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- ── 2. is_admin() — must exist before any policy references it ────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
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

-- ── 3. Now safe to add RLS policy on admins that calls is_admin() ─────────────
DROP POLICY IF EXISTS "admins_select_self" ON public.admins;
CREATE POLICY "admins_select_self" ON public.admins
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- ── 4. admin_get_all_resumes() RPC ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.admin_get_all_resumes()
RETURNS TABLE (
  id         uuid,
  share_id   text,
  title      text,
  data       jsonb,
  created_at timestamptz,
  updated_at timestamptz,
  user_id    uuid,
  user_email text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id, r.share_id, r.title, r.data,
    r.created_at, r.updated_at, r.user_id,
    u.email::text AS user_email
  FROM public.resumes r
  LEFT JOIN auth.users u ON u.id = r.user_id
  WHERE public.is_admin()
  ORDER BY r.updated_at DESC
$$;

-- ── 5. admin_get_stats() RPC ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS json
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE WHEN public.is_admin() THEN
    json_build_object(
      'total_resumes', (SELECT count(*) FROM public.resumes),
      'total_users',   (SELECT count(DISTINCT user_id) FROM public.resumes WHERE user_id IS NOT NULL),
      'resumes_today', (SELECT count(*) FROM public.resumes WHERE created_at > now() - interval '24 hours')
    )
  ELSE NULL END
$$;

-- ── 6. Admin RLS policies on resumes ─────────────────────────────────────────
DROP POLICY IF EXISTS "admin_select_all_resumes" ON public.resumes;
CREATE POLICY "admin_select_all_resumes" ON public.resumes
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_any_resume" ON public.resumes;
CREATE POLICY "admin_delete_any_resume" ON public.resumes
  FOR DELETE TO authenticated
  USING (public.is_admin());
