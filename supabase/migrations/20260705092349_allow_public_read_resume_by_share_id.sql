CREATE POLICY "public_read_by_share_id" ON resumes FOR SELECT
  TO anon USING (share_id IS NOT NULL);
