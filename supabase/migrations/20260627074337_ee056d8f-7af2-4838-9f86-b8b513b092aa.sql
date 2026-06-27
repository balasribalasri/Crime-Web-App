
-- 1) Move contact_number out of crime_reports to restrict exposure
CREATE TABLE IF NOT EXISTS public.crime_report_contacts (
  report_id uuid PRIMARY KEY REFERENCES public.crime_reports(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  contact_number text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.crime_report_contacts TO authenticated;
GRANT ALL ON public.crime_report_contacts TO service_role;

ALTER TABLE public.crime_report_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner or admin can read contact"
  ON public.crime_report_contacts FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owner can insert contact"
  ON public.crime_report_contacts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can update contact"
  ON public.crime_report_contacts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can delete contact"
  ON public.crime_report_contacts FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Backfill from existing column, then drop it
INSERT INTO public.crime_report_contacts (report_id, user_id, contact_number)
SELECT id, user_id, contact_number
FROM public.crime_reports
WHERE contact_number IS NOT NULL
ON CONFLICT (report_id) DO NOTHING;

ALTER TABLE public.crime_reports DROP COLUMN contact_number;

-- 2) Restrict SECURITY DEFINER trigger functions from being callable by API roles
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fanout_notifications() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;

-- 3) Lock down user_roles writes - admin only, explicit deny for self-promotion
CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update roles"
  ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 4) Storage: only the uploader (owner) or an admin can read crime-evidence files
DROP POLICY IF EXISTS "Authenticated can read evidence" ON storage.objects;
DROP POLICY IF EXISTS "Owner or admin can read evidence" ON storage.objects;

CREATE POLICY "Owner or admin can read evidence"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'crime-evidence'
    AND (
      owner = auth.uid()
      OR (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_role(auth.uid(), 'admin')
    )
  );
