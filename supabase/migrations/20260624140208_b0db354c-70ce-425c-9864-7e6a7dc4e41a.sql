
CREATE POLICY "Authenticated can read evidence" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'crime-evidence');
CREATE POLICY "Users upload to own folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'crime-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users update own evidence" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'crime-evidence' AND owner = auth.uid());
CREATE POLICY "Users delete own evidence" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'crime-evidence' AND owner = auth.uid());
