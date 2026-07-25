-- Create tables for the Birthday Greeting App

-- 1. Create birthday_cards table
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

-- 2. Create birthday_photos table
CREATE TABLE IF NOT EXISTS public.birthday_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_id UUID NOT NULL REFERENCES public.birthday_cards(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    caption TEXT,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.birthday_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birthday_photos ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies
-- Public read access for everyone
CREATE POLICY "Allow public read access on birthday_cards"
    ON public.birthday_cards FOR SELECT USING (true);

CREATE POLICY "Allow public read access on birthday_photos"
    ON public.birthday_photos FOR SELECT USING (true);

-- Full access for authenticated users (Admin)
CREATE POLICY "Allow full access for authenticated users on birthday_cards"
    ON public.birthday_cards FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access for authenticated users on birthday_photos"
    ON public.birthday_photos FOR ALL TO authenticated USING (true) WITH CHECK (true);
