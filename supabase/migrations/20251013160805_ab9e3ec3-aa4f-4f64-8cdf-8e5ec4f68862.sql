-- Create storage bucket for adventure cover images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('adventure-covers', 'adventure-covers', true);

-- Allow anyone to view cover images
CREATE POLICY "Anyone can view adventure covers"
ON storage.objects FOR SELECT
USING (bucket_id = 'adventure-covers');

-- Allow admins to upload cover images
CREATE POLICY "Admins can upload adventure covers"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'adventure-covers' 
  AND has_role(auth.uid(), 'admin'::app_role)
);

-- Allow admins to update cover images
CREATE POLICY "Admins can update adventure covers"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'adventure-covers' 
  AND has_role(auth.uid(), 'admin'::app_role)
);

-- Allow admins to delete cover images
CREATE POLICY "Admins can delete adventure covers"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'adventure-covers' 
  AND has_role(auth.uid(), 'admin'::app_role)
);