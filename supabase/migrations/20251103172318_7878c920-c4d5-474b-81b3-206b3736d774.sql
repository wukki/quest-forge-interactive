-- Add image_url column to sections table
ALTER TABLE public.sections ADD COLUMN image_url TEXT;

-- Create storage bucket for section images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('section-images', 'section-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for section images
CREATE POLICY "Anyone can view section images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'section-images');

CREATE POLICY "Authenticated users can upload section images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'section-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can update section images" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'section-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can delete section images" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'section-images' 
  AND auth.role() = 'authenticated'
);