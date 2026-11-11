/*
# Create resumes table

## Purpose
Stores complete resume data for the Seradolescente Carreiras resume builder.

## New Tables

### `resumes`
- `id` (uuid, primary key) — unique resume identifier
- `share_id` (text, unique) — short public share token for link sharing
- `data` (jsonb, not null) — full resume content as JSON (all sections, settings)
- `created_at` (timestamptz) — creation timestamp
- `updated_at` (timestamptz) — last update timestamp (auto-updated via trigger)

## Security

- RLS enabled on `resumes`
- CRUD open to `anon` and `authenticated` (no sign-in required; resume is identified by its UUID stored in the user's localStorage)
- `USING (true)` is intentional: this is a public, single-tenant app — each browser stores its own resume ID

## Notes

1. No user_id column — identity is managed client-side via localStorage (the resume UUID).
2. The `share_id` column is a short random token used for the public share link.
3. The `data` JSONB column holds the complete resume state so we don't need many columns.
4. An `updated_at` trigger keeps the timestamp current automatically.
*/

CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id text UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 10),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS resumes_updated_at ON resumes;
CREATE TRIGGER resumes_updated_at
  BEFORE UPDATE ON resumes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_resumes" ON resumes;
CREATE POLICY "anon_select_resumes" ON resumes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_resumes" ON resumes;
CREATE POLICY "anon_insert_resumes" ON resumes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_resumes" ON resumes;
CREATE POLICY "anon_update_resumes" ON resumes FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_resumes" ON resumes;
CREATE POLICY "anon_delete_resumes" ON resumes FOR DELETE
  TO anon, authenticated USING (true);
