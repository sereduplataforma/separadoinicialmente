/*
# Re-apply execute permission lockdown on admin SECURITY DEFINER functions

## Problem
The previous migration revoked PUBLIC execute before dropping and recreating
admin_get_all_resumes(). DROP + CREATE resets all grants to the PostgreSQL
default (PUBLIC EXECUTE), which re-exposed the function to the anon role.
CREATE OR REPLACE preserves grants; DROP + CREATE does not.

## Fix
This migration re-applies the REVOKE/GRANT statements after all functions
already exist in their hardened form. No function body changes — only
permission corrections.

## Result
- anon role: CANNOT execute any of the three functions (fixes all "Public Can Execute" warnings)
- authenticated role: CAN execute all three (required for admin panel and app auth checks)
- is_admin() remains SECURITY DEFINER to avoid infinite RLS recursion
- admin_get_all_resumes() and admin_get_stats() raise 42501 for non-admins (already in place)
*/

-- Strip the re-applied default PUBLIC grant from DROP+CREATE in the prior migration
REVOKE EXECUTE ON FUNCTION public.admin_get_all_resumes() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_get_stats()       FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin()              FROM PUBLIC;

-- Ensure only authenticated users can call these functions
GRANT EXECUTE ON FUNCTION public.admin_get_all_resumes() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_stats()       TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin()              TO authenticated;
