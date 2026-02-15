
-- Create uploads table for ID card photo submissions
CREATE TABLE public.uploads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  receipt_number TEXT NOT NULL UNIQUE DEFAULT 'RCV-' || to_char(now(), 'YYYYMMDD-HH24MISS') || '-' || substr(gen_random_uuid()::text, 1, 4),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'uploading', 'completed', 'failed')),
  file_url TEXT,
  file_name TEXT,
  file_size BIGINT,
  quality_score NUMERIC(5,2),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;

-- Public insert policy (no auth required for mobile app)
CREATE POLICY "Anyone can create uploads"
ON public.uploads FOR INSERT
WITH CHECK (true);

-- Public select policy for checking upload status
CREATE POLICY "Anyone can view uploads by receipt number"
ON public.uploads FOR SELECT
USING (true);

-- Public update policy
CREATE POLICY "Anyone can update uploads"
ON public.uploads FOR UPDATE
USING (true);

-- Create storage bucket for ID card photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('id-photos', 'id-photos', false);

-- Storage policies
CREATE POLICY "Anyone can upload id photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'id-photos');

CREATE POLICY "Anyone can view id photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'id-photos');

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_uploads_updated_at
BEFORE UPDATE ON public.uploads
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
