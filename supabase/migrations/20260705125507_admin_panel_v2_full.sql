/*
# Admin Panel v2 — Full Feature Set

## Summary
Extends admin infrastructure: resume status management, action logging,
richer RPC return types (status, candidate_name, candidate_phone).

## Changes
- resumes: adds `status` column (ativo | desativado | oculto)
- admin_logs: new table for auditing admin actions
- admin_update_any_resume: new RLS policy for admins to UPDATE resumes
- admin_get_all_resumes(): dropped and recreated with new columns
- admin_get_stats(): updated with active/disabled/hidden counts
*/

-- ── 1. Status column ─────────────────────────────────────────────────────────
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'resumes' AND column_name = 'status'
  ) THEN
    ALTER TABLE public.resumes
      ADD COLUMN status text NOT NULL DEFAULT 'ativo'
      CHECK (status IN ('ativo', 'desativado', 'oculto'));
  END IF;
END $$;

-- ── 2. Admin logs table ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email text NOT NULL,
  action      text NOT NULL,
  resume_id   uuid,
  resume_name text,
  details     jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_select_logs" ON public.admin_logs;
CREATE POLICY "admins_select_logs" ON public.admin_logs
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admins_insert_logs" ON public.admin_logs;
CREATE POLICY "admins_insert_logs" ON public.admin_logs
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

-- ── 3. Admin UPDATE policy on resumes ────────────────────────────────────────
DROP POLICY IF EXISTS "admin_update_any_resume" ON public.resumes;
CREATE POLICY "admin_update_any_resume" ON public.resumes
  FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ── 4. Drop + recreate admin_get_all_resumes with new return type ─────────────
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
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id, r.share_id, r.title, r.data, r.created_at, r.updated_at, r.user_id,
    u.email::text AS user_email,
    r.status,
    COALESCE(NULLIF(r.title,''), r.data->'personalInfo'->>'name', 'Sem título') AS candidate_name,
    COALESCE(r.data->'personalInfo'->>'phone', '') AS candidate_phone
  FROM public.resumes r
  LEFT JOIN auth.users u ON u.id = r.user_id
  WHERE public.is_admin()
  ORDER BY r.updated_at DESC
$$;

-- ── 5. Update admin_get_stats ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS json LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN public.is_admin() THEN json_build_object(
    'total_resumes',  (SELECT count(*) FROM public.resumes),
    'total_active',   (SELECT count(*) FROM public.resumes WHERE status = 'ativo'),
    'total_disabled', (SELECT count(*) FROM public.resumes WHERE status = 'desativado'),
    'total_hidden',   (SELECT count(*) FROM public.resumes WHERE status = 'oculto'),
    'total_users',    (SELECT count(DISTINCT user_id) FROM public.resumes WHERE user_id IS NOT NULL),
    'resumes_today',  (SELECT count(*) FROM public.resumes WHERE created_at > now() - interval '24 hours')
  ) ELSE NULL END
$$;
