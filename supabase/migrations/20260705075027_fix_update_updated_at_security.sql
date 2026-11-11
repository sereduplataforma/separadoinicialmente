-- Revoke direct RPC execution of the trigger function from public roles.
-- It only needs to be called internally by the trigger, not by API clients.
REVOKE EXECUTE ON FUNCTION public.update_updated_at() FROM anon, authenticated, public;
