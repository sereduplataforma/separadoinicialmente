/*
# Definitive permission lockdown for admin SECURITY DEFINER functions

## Root cause
Supabase automatically creates explicit grants to `anon`, `authenticated`, and
`service_role` when functions are created in the public schema. Previous
migrations only revoked from the `PUBLIC` pseudo-role, which does NOT remove
these individual role grants. As a result all three roles retained EXECUTE.

## Strategy
- admin_get_all_resumes / admin_get_stats: now served exclusively by edge
  functions (which authenticate + check admin status server-side). Revoke
  EXECUTE from ALL roles including authenticated — no frontend code calls
  these RPCs directly anymore.
- is_admin: must remain callable by `authenticated` because RLS policies on
  resumes and admin_logs reference it. Revoking from authenticated would break
  those policies. Only anon and service_role are revoked.

## Result after this migration
| Function                | anon | authenticated | service_role |
|-------------------------|------|---------------|--------------|
| is_admin                |  ✗   |       ✓       |      ✗       |
| admin_get_all_resumes   |  ✗   |       ✗       |      ✗       |
| admin_get_stats         |  ✗   |       ✗       |      ✗       |
*/

-- ── admin_get_all_resumes — revoke all; now served by edge function ───────────
REVOKE EXECUTE ON FUNCTION public.admin_get_all_resumes() FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_get_all_resumes() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_get_all_resumes() FROM service_role;

-- ── admin_get_stats — revoke all; now served by edge function ─────────────────
REVOKE EXECUTE ON FUNCTION public.admin_get_stats() FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_get_stats() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_get_stats() FROM service_role;

-- ── is_admin — revoke anon and service_role; keep authenticated for RLS ───────
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM service_role;
