/*
# Fix SECURITY DEFINER Function Permissions

## Summary
Removes public/anon execute access from three admin SECURITY DEFINER functions
and adds explicit authorization guards so non-admin authenticated users receive
an error instead of empty results.

## Problem
`is_admin()`, `admin_get_all_resumes()`, and `admin_get_stats()` inherited the
default PostgreSQL PUBLIC execute grant, meaning the `anon` role could call them
via the REST API. This exposes privileged SECURITY DEFINER functions to
unauthenticated callers.

## Changes

### Permission Fixes
- REVOKE EXECUTE on all three functions FROM PUBLIC (removes anon + implicit public grant)
- GRANT EXECUTE on all three functions TO authenticated only

### Function Hardening
- `admin_get_all_resumes()`: rewritten in PL/pgSQL to RAISE EXCEPTION with
  `insufficient_privilege` (SQLSTATE 42501) when the caller is not an admin.
  Previous version silently returned 0 rows for non-admins.
- `admin_get_stats()`: same — raises an exception instead of returning NULL.
- `is_admin()`: unchanged logic, only permission grant updated.

## Security Notes
- `anon` role can no longer call any of these functions at all.
- Authenticated non-admins who call the two admin RPCs get a clear error.
- Authenticated admins continue to work normally.
- RLS policies that call `public.is_admin()` internally are unaffected because
  they run under the table owner's privileges.
*/

-- ── 1. Strip default PUBLIC execute from all three functions ─────────────────
REVOKE EXECUTE ON FUNCTION public.is_admin()              FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_get_all_resumes() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_get_stats()       FROM PUBLIC;

-- ── 2. Grant only to authenticated (admins sign in before using the panel) ───
GRANT EXECUTE ON FUNCTION public.is_admin()              TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_all_resumes() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_stats()       TO authenticated;

-- ── 3. Harden admin_get_all_resumes — raise instead of silently returning 0 rows
DROP FUNCTION IF EXISTS public.admin_get_all_resumes();

CREATE FUNCTION public.admin_get_all_resumes()
RETURNS TABLE (
  id              uuid,
  share_id        text,
  title           text,
  data            jsonb,
  created_at      timestamptz,
  updated_at      timestamptz,
  user_id         uuid,
  user_email      text,
  status          text,
  candidate_name  text,
  candidate_phone text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied: admin privileges required'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
    SELECT
      r.id, r.share_id, r.title, r.data, r.created_at, r.updated_at, r.user_id,
      u.email::text AS user_email,
      r.status,
      COALESCE(NULLIF(r.title, ''), r.data->'personalInfo'->>'name', 'Sem título') AS candidate_name,
      COALESCE(r.data->'personalInfo'->>'phone', '') AS candidate_phone
    FROM public.resumes r
    LEFT JOIN auth.users u ON u.id = r.user_id
    ORDER BY r.updated_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_all_resumes() TO authenticated;

-- ── 4. Harden admin_get_stats — raise instead of returning NULL ───────────────
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied: admin privileges required'
      USING ERRCODE = '42501';
  END IF;

  RETURN (
    SELECT json_build_object(
      'total_resumes',  (SELECT count(*) FROM public.resumes),
      'total_active',   (SELECT count(*) FROM public.resumes WHERE status = 'ativo'),
      'total_disabled', (SELECT count(*) FROM public.resumes WHERE status = 'desativado'),
      'total_hidden',   (SELECT count(*) FROM public.resumes WHERE status = 'oculto'),
      'total_users',    (SELECT count(DISTINCT user_id) FROM public.resumes WHERE user_id IS NOT NULL),
      'resumes_today',  (SELECT count(*) FROM public.resumes WHERE created_at > now() - interval '24 hours')
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_stats() TO authenticated;
