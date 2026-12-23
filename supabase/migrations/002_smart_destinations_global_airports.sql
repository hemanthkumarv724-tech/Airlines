-- SkyWings Global — Extended Migration 002: Smart Destinations, Languages, Global Airports & Preferences
-- Safe to run after 001_skywings_schema.sql. Uses IF NOT EXISTS / ADD COLUMN IF NOT EXISTS.

-- 1. countries
CREATE TABLE IF NOT EXISTS public.countries (
  iso_code CHAR(2) PRIMARY KEY,
  name TEXT NOT NULL,
  continent TEXT,
  default_currency CHAR(3) DEFAULT 'INR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. cities
CREATE TABLE IF NOT EXISTS public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  state_province TEXT,
  country_code CHAR(2) NOT NULL REFERENCES public.countries(iso_code) ON DELETE CASCADE,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, country_code)
);

-- 3. languages (20 supported UI & destination languages)
CREATE TABLE IF NOT EXISTS public.languages (
  code VARCHAR(8) PRIMARY KEY,
  name TEXT NOT NULL,
  native_name TEXT NOT NULL,
  is_rtl BOOLEAN NOT NULL DEFAULT false,
  is_ui_supported BOOLEAN NOT NULL DEFAULT true
);

-- 4. Extend airports with OurAirports directory + booking provider status
ALTER TABLE public.airports
  ADD COLUMN IF NOT EXISTS scheduled_service BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS provider_available BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS data_source TEXT NOT NULL DEFAULT 'OurAirports',
  ADD COLUMN IF NOT EXISTS elevation_ft INTEGER,
  ADD COLUMN IF NOT EXISTS municipality TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_airports_iata ON public.airports (iata_code);
CREATE INDEX IF NOT EXISTS idx_airports_icao ON public.airports (icao_code);
CREATE INDEX IF NOT EXISTS idx_airports_state ON public.airports (lower(state));
CREATE INDEX IF NOT EXISTS idx_airports_type ON public.airports (airport_type);
CREATE INDEX IF NOT EXISTS idx_airports_provider ON public.airports (provider_available);

-- 5. destinations
CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airport_iata CHAR(3) UNIQUE NOT NULL REFERENCES public.airports(iata_code) ON DELETE CASCADE,
  city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  landmark_label TEXT,
  description TEXT,
  popular_attractions TEXT[] NOT NULL DEFAULT '{}',
  weather_summary TEXT,
  starting_fare_inr INTEGER,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  data_source TEXT NOT NULL DEFAULT 'SkyWings Curated Directory',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. destination_images (properly attributed photos & WebP/AVIF URLs)
CREATE TABLE IF NOT EXISTS public.destination_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  format VARCHAR(12) NOT NULL DEFAULT 'webp',
  attribution TEXT NOT NULL,
  license TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_dest_images_dest ON public.destination_images (destination_id);

-- 7. destination_languages (suggested local languages per destination)
CREATE TABLE IF NOT EXISTS public.destination_languages (
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  language_code VARCHAR(8) NOT NULL REFERENCES public.languages(code) ON DELETE CASCADE,
  display_order SMALLINT NOT NULL DEFAULT 1,
  PRIMARY KEY (destination_id, language_code)
);

-- 8. flight_offers (cached or provider-synced fare offers)
CREATE TABLE IF NOT EXISTS public.flight_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'demo_schedule',
  origin_iata CHAR(3) NOT NULL REFERENCES public.airports(iata_code),
  destination_iata CHAR(3) NOT NULL REFERENCES public.airports(iata_code),
  via_iata CHAR(3) REFERENCES public.airports(iata_code),
  flight_number TEXT NOT NULL,
  airline_code CHAR(2),
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('economy', 'premiumEconomy', 'business', 'firstClass')),
  fare_inr INTEGER NOT NULL CHECK (fare_inr >= 0),
  duration_minutes INTEGER NOT NULL,
  distance_km INTEGER NOT NULL,
  stops SMALLINT NOT NULL DEFAULT 0,
  seats_available INTEGER NOT NULL DEFAULT 10,
  valid_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_flight_offers_route ON public.flight_offers (origin_iata, destination_iata, cabin_class);

-- 9. user_preferences
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  preferred_language VARCHAR(8) NOT NULL DEFAULT 'en' REFERENCES public.languages(code),
  preferred_currency CHAR(3) NOT NULL DEFAULT 'INR',
  preferred_cabin_class TEXT NOT NULL DEFAULT 'economy' CHECK (preferred_cabin_class IN ('economy', 'premiumEconomy', 'business', 'firstClass')),
  home_airport_iata CHAR(3) REFERENCES public.airports(iata_code),
  theme_mode TEXT NOT NULL DEFAULT 'light' CHECK (theme_mode IN ('light', 'dark')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flight_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read countries" ON public.countries FOR SELECT USING (true);
CREATE POLICY "Public read cities" ON public.cities FOR SELECT USING (true);
CREATE POLICY "Public read languages" ON public.languages FOR SELECT USING (true);
CREATE POLICY "Public read destinations" ON public.destinations FOR SELECT USING (true);
CREATE POLICY "Public read destination_images" ON public.destination_images FOR SELECT USING (true);
CREATE POLICY "Public read destination_languages" ON public.destination_languages FOR SELECT USING (true);
CREATE POLICY "Public read flight_offers" ON public.flight_offers FOR SELECT USING (true);
CREATE POLICY "Users manage own preferences" ON public.user_preferences
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_uid = auth.uid()));

-- Seed 20 supported languages
INSERT INTO public.languages (code, name, native_name, is_rtl, is_ui_supported) VALUES
  ('en', 'English', 'English', false, true),
  ('te', 'Telugu', 'తెలుగు', false, true),
  ('hi', 'Hindi', 'हिन्दी', false, true),
  ('ta', 'Tamil', 'தமிழ்', false, true),
  ('kn', 'Kannada', 'ಕನ್ನಡ', false, true),
  ('ml', 'Malayalam', 'മലയാളം', false, true),
  ('bn', 'Bengali', 'বাংলা', false, true),
  ('mr', 'Marathi', 'मराठी', false, true),
  ('gu', 'Gujarati', 'ગુજરાતી', false, true),
  ('pa', 'Punjabi', 'ਪੰਜਾਬੀ', false, true),
  ('ur', 'Urdu', 'اردو', true, true),
  ('ar', 'Arabic', 'العربية', true, true),
  ('fr', 'French', 'Français', false, true),
  ('de', 'German', 'Deutsch', false, true),
  ('es', 'Spanish', 'Español', false, true),
  ('pt', 'Portuguese', 'Português', false, true),
  ('ja', 'Japanese', '日本語', false, true),
  ('ko', 'Korean', '한국어', false, true),
  ('zh', 'Chinese', '中文', false, true),
  ('ru', 'Russian', 'Русский', false, true)
ON CONFLICT (code) DO NOTHING;
