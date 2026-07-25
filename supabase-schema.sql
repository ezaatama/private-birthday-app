-- ==============================================================================
-- SUPABASE DATABASE & STORAGE SCHEMA SETUP
-- Project: Private Birthday Greeting App
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- STEP 1: CREATE TABLES
-- ------------------------------------------------------------------------------

-- Table: birthday_cards
-- Stores individual birthday greeting card metadata and content.
CREATE TABLE IF NOT EXISTS public.birthday_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    recipient_name TEXT NOT NULL,
    birthday_date TIMESTAMPTZ NOT NULL,
    headline TEXT NOT NULL,
    message TEXT NOT NULL,
    music_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Table: birthday_photos
-- Stores image gallery attachments related to a birthday card.
CREATE TABLE IF NOT EXISTS public.birthday_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_id UUID NOT NULL REFERENCES public.birthday_cards(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    caption TEXT,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ------------------------------------------------------------------------------
-- STEP 2: ENABLE ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------

ALTER TABLE public.birthday_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birthday_photos ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- STEP 3: CREATE RLS POLICIES FOR TABLES
-- ------------------------------------------------------------------------------

-- Allow public (unauthenticated) users to read birthday cards and photos via slug
CREATE POLICY "Allow public read access on birthday_cards"
    ON public.birthday_cards FOR SELECT USING (true);

CREATE POLICY "Allow public read access on birthday_photos"
    ON public.birthday_photos FOR SELECT USING (true);

-- Allow authenticated users (Admin) full CRUD access to cards and photos
CREATE POLICY "Allow full access for authenticated users on birthday_cards"
    ON public.birthday_cards FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access for authenticated users on birthday_photos"
    ON public.birthday_photos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- STEP 4: STORAGE BUCKET & RLS POLICIES
-- ------------------------------------------------------------------------------

-- Create the public storage bucket for photos if it doesn't already exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('birthday-assets', 'birthday-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Public Read Access
CREATE POLICY "Public Read Storage Access" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'birthday-assets');

-- Storage Policy: Authenticated User Upload Access
CREATE POLICY "Authenticated Upload Storage Access" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'birthday-assets');

-- Storage Policy: Authenticated User Delete Access
CREATE POLICY "Authenticated Delete Storage Access" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'birthday-assets');
