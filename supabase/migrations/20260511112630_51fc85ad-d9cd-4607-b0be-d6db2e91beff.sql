
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('hero-media', 'hero-media', true, 104857600, ARRAY['video/mp4','video/webm','video/quicktime','image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 104857600,
  allowed_mime_types = ARRAY['video/mp4','video/webm','video/quicktime','image/jpeg','image/png','image/webp'];

CREATE POLICY "hero-media public read" ON storage.objects
FOR SELECT USING (bucket_id = 'hero-media');

CREATE POLICY "hero-media admin insert" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'hero-media' AND private.has_role(auth.uid(), 'admin'));

CREATE POLICY "hero-media admin update" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'hero-media' AND private.has_role(auth.uid(), 'admin'));

CREATE POLICY "hero-media admin delete" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'hero-media' AND private.has_role(auth.uid(), 'admin'));
