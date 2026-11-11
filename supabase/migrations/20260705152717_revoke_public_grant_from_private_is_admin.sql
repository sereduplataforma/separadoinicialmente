-- Revoke the auto-granted PUBLIC execute from private.is_admin().
-- Only authenticated and service_role need it (for RLS policy evaluation).
REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_admin() FROM anon;
