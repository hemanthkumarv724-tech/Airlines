-- SkyWings Global — PostgreSQL / Supabase Migration Schema
-- Covers all core airline booking, airport, offer, AI assistant, and support tables with RLS policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. users
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'en',
  preferred_currency TEXT NOT NULL DEFAULT 'INR',
  skymiles_number TEXT UNIQUE,
  skymiles_tier TEXT NOT NULL DEFAULT 'Silver',
  skymiles_balance INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. company_profile
CREATE TABLE IF NOT EXISTS public.company_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL DEFAULT 'SkyWings Global',
  founder_name TEXT NOT NULL DEFAULT 'VASANNAGARI HEMANTH KUMAR',
  ceo_name TEXT NOT NULL DEFAULT 'VASANNAGARI HEMANTH KUMAR',
  short_name TEXT NOT NULL DEFAULT 'V. HEMANTH KUMAR',
  tagline TEXT NOT NULL DEFAULT 'Your Journey Starts Here',
  platform_title TEXT,
  description TEXT,
  mission TEXT,
  vision TEXT,
  leadership_statement TEXT,
  founder_photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. airports
CREATE TABLE IF NOT EXISTS public.airports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iata_code CHAR(3) UNIQUE NOT NULL,
  icao_code CHAR(4) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  country TEXT NOT NULL,
  country_code CHAR(2) NOT NULL,
  airport_type TEXT NOT NULL CHECK (airport_type IN ('international', 'domestic', 'regional')),
  terminal_info TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timezone TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_airports_city ON public.airports (lower(city));
CREATE INDEX IF NOT EXISTS idx_airports_country ON public.airports (lower(country));

-- 4. airlines
CREATE TABLE IF NOT EXISTS public.airlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iata_code CHAR(2) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  country TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. flights
CREATE TABLE IF NOT EXISTS public.flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID REFERENCES public.airlines(id) ON DELETE SET NULL,
  flight_number TEXT NOT NULL,
  aircraft TEXT NOT NULL,
  origin_iata CHAR(3) NOT NULL REFERENCES public.airports(iata_code),
  destination_iata CHAR(3) NOT NULL REFERENCES public.airports(iata_code),
  via_iata CHAR(3) REFERENCES public.airports(iata_code),
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,
  distance_km INTEGER NOT NULL,
  stops SMALLINT NOT NULL DEFAULT 0 CHECK (stops >= 0 AND stops <= 2),
  layover_minutes INTEGER DEFAULT 0,
  terminal TEXT,
  gate TEXT,
  status TEXT NOT NULL DEFAULT 'Scheduled',
  is_international BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_flights_route ON public.flights (origin_iata, destination_iata);

-- 6. fares
CREATE TABLE IF NOT EXISTS public.fares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('economy', 'premiumEconomy', 'business', 'firstClass')),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  base_fare_inr INTEGER NOT NULL CHECK (base_fare_inr >= 0),
  taxes_inr INTEGER NOT NULL DEFAULT 0,
  baggage_checked_kg INTEGER NOT NULL DEFAULT 15,
  baggage_cabin_kg INTEGER NOT NULL DEFAULT 7,
  available_seats INTEGER NOT NULL DEFAULT 20,
  UNIQUE (flight_id, cabin_class)
);

-- 7. offers
CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  festival_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  discount_percent INTEGER NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 90),
  max_discount_inr INTEGER NOT NULL,
  min_booking_value_inr INTEGER NOT NULL DEFAULT 0,
  valid_till DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  terms TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL,
  airline_pnr TEXT,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  flight_id UUID REFERENCES public.flights(id) ON DELETE SET NULL,
  departure_date DATE NOT NULL,
  cabin_class TEXT NOT NULL,
  trip_type TEXT NOT NULL DEFAULT 'one-way',
  base_fare_inr INTEGER NOT NULL,
  taxes_inr INTEGER NOT NULL,
  addons_inr INTEGER NOT NULL DEFAULT 0,
  discount_inr INTEGER NOT NULL DEFAULT 0,
  total_amount_inr INTEGER NOT NULL,
  promo_code TEXT REFERENCES public.offers(code) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'confirmed', 'checked_in', 'cancelled', 'refund_pending', 'refunded')),
  sandbox_mode BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings (user_id);

-- 9. passengers
CREATE TABLE IF NOT EXISTS public.passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  title TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  passenger_type TEXT NOT NULL DEFAULT 'adult',
  email TEXT,
  phone TEXT,
  passport_number TEXT,
  seat_number TEXT,
  meal_preference TEXT,
  special_assistance TEXT
);

-- 10. payments (NEVER store raw card numbers or CVV)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  gateway_order_id TEXT UNIQUE NOT NULL,
  gateway_transaction_id TEXT UNIQUE,
  provider TEXT NOT NULL DEFAULT 'sandbox_demo',
  payment_method TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('created', 'paid', 'failed', 'cancelled', 'refunded')),
  signature_verified BOOLEAN NOT NULL DEFAULT false,
  sandbox_mode BOOLEAN NOT NULL DEFAULT true,
  refund_amount_inr INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. tickets
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  ticket_number TEXT UNIQUE NOT NULL,
  qr_verification_token TEXT UNIQUE NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_valid BOOLEAN NOT NULL DEFAULT true
);

-- 12. search_history
CREATE TABLE IF NOT EXISTS public.search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  origin_iata CHAR(3),
  destination_iata CHAR(3),
  via_iata CHAR(3),
  cabin_class TEXT,
  passengers_count INTEGER NOT NULL DEFAULT 1,
  result_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. ai_conversations
CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  user_prompt TEXT NOT NULL,
  parsed_criteria JSONB,
  assistant_reply TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'rule_engine',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  booking_ref TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'in_review', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Public read policies for catalog data
CREATE POLICY "Public read company_profile" ON public.company_profile FOR SELECT USING (true);
CREATE POLICY "Public read airports" ON public.airports FOR SELECT USING (true);
CREATE POLICY "Public read airlines" ON public.airlines FOR SELECT USING (true);
CREATE POLICY "Public read flights" ON public.flights FOR SELECT USING (true);
CREATE POLICY "Public read fares" ON public.fares FOR SELECT USING (true);
CREATE POLICY "Public read offers" ON public.offers FOR SELECT USING (is_active = true);

-- User-owned records
CREATE POLICY "Users read own profile" ON public.users FOR SELECT USING (auth.uid() = auth_uid);
CREATE POLICY "Users update own profile" ON public.users FOR UPDATE USING (auth.uid() = auth_uid);
CREATE POLICY "Users read own bookings" ON public.bookings FOR SELECT USING (
  user_id IN (SELECT id FROM public.users WHERE auth_uid = auth.uid())
);
CREATE POLICY "Anyone can submit contact inquiry" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Seed company profile record
INSERT INTO public.company_profile (company_name, founder_name, ceo_name, short_name, tagline, platform_title, description)
VALUES (
  'SkyWings Global',
  'VASANNAGARI HEMANTH KUMAR',
  'VASANNAGARI HEMANTH KUMAR',
  'V. HEMANTH KUMAR',
  'Your Journey Starts Here',
  'Global Airline Booking & AI Travel Platform',
  'Founded and led by VASANNAGARI HEMANTH KUMAR, SkyWings Global connects travelers with domestic, regional, and international flight options.'
)
ON CONFLICT DO NOTHING;
