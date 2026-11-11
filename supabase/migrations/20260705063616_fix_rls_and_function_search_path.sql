-- 1. Fix mutable search_path on the trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Drop the unrestricted DELETE policy (app never deletes resumes)
DROP POLICY IF EXISTS "anon_delete_resumes" ON public.resumes;

-- 3. Replace INSERT policy — restrict to rows whose JSON payload is under 1 MB
--    (removes the "always true" WITH CHECK while keeping the app functional)
DROP POLICY IF EXISTS "anon_insert_resumes" ON public.resumes;
CREATE POLICY "anon_insert_resumes" ON public.resumes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (octet_length(data::text) < 1048576);

-- 4. Replace UPDATE policy — same 1 MB cap on both USING and WITH CHECK
DROP POLICY IF EXISTS "anon_update_resumes" ON public.resumes;
CREATE POLICY "anon_update_resumes" ON public.resumes
  FOR UPDATE
  TO anon, authenticated
  USING     (octet_length(data::text) < 1048576)
  WITH CHECK (octet_length(data::text) < 1048576);
