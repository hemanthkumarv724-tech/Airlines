import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { AIRPORTS, INITIAL_FLIGHTS, OFFERS, INITIAL_COMPANY_PROFILE, INITIAL_USER } from '../data/mockData';
import { Flight, CabinClass, Offer } from '../types';

export interface ServerBookingRecord {
  id: string;
  bookingRef: string;
  ticketNumber: string;
  qrToken: string;
  flightId: string;
  flight: Flight;
  departureDate: string;
  selectedClass: CabinClass;
  passengers: any[];
  addOns: any;
  baseFare: number;
  taxes: number;
  addOnsTotal: number;
  discountTotal: number;
  totalAmount: number;
  promoCode?: string;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded' | 'cancelled';
  transactionId: string;
  bookingDate: string;
  status: 'Confirmed' | 'Pending Payment' | 'Payment Processing' | 'Cancelled' | 'Refund Pending';
  checkInStatus?: boolean;
  terminal?: string;
  gate?: string;
  sandboxMode: boolean;
  refundAmount?: number;
  refundReason?: string;
}

export interface SearchHistoryEntry {
  id: string;
  origin?: string;
  destination?: string;
  viaAirport?: string;
  cabinClass: CabinClass;
  passengersCount: number;
  resultCount: number;
  timestamp: string;
}

export interface AiConversationEntry {
  id: string;
  prompt: string;
  parsedCriteria?: any;
  replySummary: string;
  resultCount: number;
  source: 'gemini' | 'rule_engine';
  timestamp: string;
}

export interface ContactMessageEntry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  bookingRef?: string;
  message: string;
  status: 'received' | 'in_review' | 'resolved';
  createdAt: string;
}

// In-memory demo-mode ledger (resets when server restarts; configure Supabase for persistent DB)
export const serverLedger = {
  companyProfile: { ...INITIAL_COMPANY_PROFILE },
  users: [
    {
      id: INITIAL_USER.id,
      name: INITIAL_USER.name,
      email: INITIAL_USER.email,
      phone: INITIAL_USER.phone,
      role: INITIAL_USER.role,
      preferredLanguage: 'en',
      skyMilesTier: INITIAL_USER.skyMilesTier,
      skyMilesBalance: INITIAL_USER.skyMilesBalance,
      createdAt: INITIAL_USER.createdAt,
    }
  ],
  offers: [...OFFERS] as Offer[],
  orders: new Map<string, { orderId: string; pnr: string; amount: number; status: 'created' | 'paid' | 'failed' | 'cancelled'; createdAt: number }>(),
  intents: new Map<string, { intentId: string; flightId: string; departureDate: string; expiresAt: number; fare: number }>(),
  bookings: new Map<string, ServerBookingRecord>(),
  qrTokens: new Map<string, string>(),
  processedTransactions: new Set<string>(),
  searchHistory: [] as SearchHistoryEntry[],
  aiConversations: [] as AiConversationEntry[],
  contactMessages: [] as ContactMessageEntry[],
};

// Seed one sample booking record for immediate ticket verification demo
serverLedger.bookings.set('SW-DEL9821', {
  id: 'bk-1001',
  bookingRef: 'SW-DEL9821',
  ticketNumber: 'DEMO-771920491801',
  qrToken: 'qr_sec_9821_del_demo_auth_token',
  flightId: 'SW-101',
  flight: INITIAL_FLIGHTS[0],
  departureDate: '2026-08-25',
  selectedClass: 'business',
  passengers: [
    {
      id: 'p-1',
      title: 'Mr',
      firstName: 'Aryan',
      lastName: 'Sharma',
      type: 'adult',
      email: 'hemanthkumarv724@gmail.com',
      phone: '+91 98765 43210',
      seatNumber: '3A',
      mealPreference: 'Hindu Non-Vegetarian',
    }
  ],
  addOns: { extraBaggageKg: 0, travelInsurance: true, loungeAccess: true, priorityBoarding: true, wifiPass: true, carbonOffset: true },
  baseFare: 9999,
  taxes: 1200,
  addOnsTotal: 799,
  discountTotal: 2500,
  totalAmount: 9498,
  promoCode: 'INDEPENDENCE25',
  paymentMethod: 'UPI (Sandbox Demo)',
  paymentStatus: 'paid',
  transactionId: 'TXN_DEMO_9872140921',
  bookingDate: '2026-08-18',
  status: 'Confirmed',
  checkInStatus: true,
  gate: 'G14',
  terminal: 'T3',
  sandboxMode: true,
});
serverLedger.qrTokens.set('qr_sec_9821_del_demo_auth_token', 'SW-DEL9821');

let ai: GoogleGenAI | null = null;
export function getGeminiInstance(): GoogleGenAI | null {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return ai;
}

// Cryptographically secure unpredictable QR verification token
export function generateSecureQrToken(pnr: string): string {
  const bytes = crypto.randomBytes(16).toString('hex');
  return `swv_${pnr.toLowerCase().replace(/[^a-z0-9]/g, '')}_${bytes}`;
}

// Spelling-variation alias dictionary for intelligent airport search
const CITY_ALIASES: Record<string, string[]> = {
  TIR: ['tirupathi', 'thirupathi', 'thirupati', 'tirumala', 'renigunta'],
  BLR: ['bangalore', 'bengalooru', 'kempegowda'],
  MAA: ['madras'],
  BOM: ['bombay'],
  CCU: ['calcutta'],
  COK: ['cochin'],
  VTZ: ['vizag', 'vishakapatnam', 'vishakhapatnam'],
  VGA: ['bezawada', 'gannavaram'],
  CDP: ['cuddapah'],
  KJB: ['orvakal'],
  RJA: ['rajamahendravaram'],
  DXB: ['dubei', 'uae'],
  LHR: ['heathrow', 'uk'],
  JFK: ['nyc', 'newyork', 'usa'],
  DEL: ['new delhi', 'indira gandhi'],
  HYD: ['shamshabad', 'secunderabad'],
};

export function searchAirports(query: string) {
  const q = query.toLowerCase().trim();
  if (!q) return { airports: AIRPORTS, totalCount: AIRPORTS.length };

  const filtered = AIRPORTS.filter((a) => {
    const aliases = CITY_ALIASES[a.code] || [];
    const fields = [
      a.code,
      a.icaoCode,
      a.city,
      a.name,
      a.country,
      a.state || '',
      ...aliases,
    ].map((f) => f.toLowerCase());

    return fields.some((f) => f.includes(q) || q.includes(f) && f.length >= 3);
  });

  return { airports: filtered, totalCount: AIRPORTS.length };
}

export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getCoordinateDistance(originCode: string, destCode: string, fallbackKm: number): number {
  const o = AIRPORTS.find((a) => a.code === originCode);
  const d = AIRPORTS.find((a) => a.code === destCode);
  if (o && d && (o.lat !== d.lat || o.lng !== d.lng)) {
    return haversineDistanceKm(o.lat, o.lng, d.lat, d.lng);
  }
  return fallbackKm;
}

function enrichFlightWithDistance(flight: Flight): Flight {
  if (flight.segments && flight.segments.length > 0) {
    const segs = flight.segments.map((s) => ({
      ...s,
      distanceKm: getCoordinateDistance(s.originAirport, s.destinationAirport, s.distanceKm),
    }));
    const totalKm = segs.reduce((sum, s) => sum + s.distanceKm, 0);
    return { ...flight, segments: segs, distanceKm: totalKm };
  }
  return {
    ...flight,
    distanceKm: getCoordinateDistance(flight.departureAirport, flight.arrivalAirport, flight.distanceKm),
  };
}

function synthesizeConnectingFlight(leg1: Flight, leg2: Flight, hub: string): Flight {
  const combinedPrice = {
    economy: leg1.prices.economy + leg2.prices.economy,
    premiumEconomy: leg1.prices.premiumEconomy + leg2.prices.premiumEconomy,
    business: leg1.prices.business + leg2.prices.business,
    firstClass: leg1.prices.firstClass + leg2.prices.firstClass,
  };
  const layoverMinutes = 120;
  const totalMinutes = leg1.durationMinutes + leg2.durationMinutes + layoverMinutes;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return {
    id: `SW-CONN-${leg1.flightNumber}-${leg2.flightNumber}`,
    flightNumber: `${leg1.flightNumber} / ${leg2.flightNumber}`,
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: `${leg1.aircraft} / ${leg2.aircraft}`,
    departureAirport: leg1.departureAirport,
    arrivalAirport: leg2.arrivalAirport,
    departureTime: leg1.departureTime,
    arrivalTime: leg2.arrivalTime,
    duration: `${hours}h ${mins}m`,
    durationMinutes: totalMinutes,
    distanceKm: leg1.distanceKm + leg2.distanceKm,
    stops: 1,
    stopAirport: hub,
    viaAirports: [hub],
    layoverDuration: '2h 00m',
    flyingTimeMinutes: leg1.durationMinutes + leg2.durationMinutes,
    layoverTimeMinutes: layoverMinutes,
    segments: [
      {
        segmentNumber: 1,
        flightNumber: leg1.flightNumber,
        aircraft: leg1.aircraft,
        originAirport: leg1.departureAirport,
        destinationAirport: leg1.arrivalAirport,
        departureTime: leg1.departureTime,
        arrivalTime: leg1.arrivalTime,
        duration: leg1.duration,
        durationMinutes: leg1.durationMinutes,
        distanceKm: leg1.distanceKm,
        terminal: leg1.terminal,
        gate: leg1.gate,
        layoverAfterMinutes: layoverMinutes,
      },
      {
        segmentNumber: 2,
        flightNumber: leg2.flightNumber,
        aircraft: leg2.aircraft,
        originAirport: leg2.departureAirport,
        destinationAirport: leg2.arrivalAirport,
        departureTime: leg2.departureTime,
        arrivalTime: leg2.arrivalTime,
        duration: leg2.duration,
        durationMinutes: leg2.durationMinutes,
        distanceKm: leg2.distanceKm,
        terminal: leg2.terminal,
        gate: leg2.gate,
      },
    ],
    isInternational: Boolean(leg2.isInternational || leg1.isInternational),
    status: 'Scheduled',
    prices: combinedPrice,
    availableSeats: {
      economy: Math.min(leg1.availableSeats.economy, leg2.availableSeats.economy),
      premiumEconomy: Math.min(leg1.availableSeats.premiumEconomy, leg2.availableSeats.premiumEconomy),
      business: Math.min(leg1.availableSeats.business, leg2.availableSeats.business),
      firstClass: Math.min(leg1.availableSeats.firstClass, leg2.availableSeats.firstClass),
    },
    terminal: leg1.terminal,
    gate: leg1.gate,
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
  };
}

export function searchFlights(params: {
  origin?: string;
  destination?: string;
  destinationCodes?: string[];
  viaAirport?: string;
  departureDate?: string;
  returnDate?: string;
  tripType?: string;
  passengers?: { adults: number; children: number; infants: number };
  cabinClass?: CabinClass;
  directFlightsOnly?: boolean;
  maxPrice?: number;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night' | 'any';
  stops?: number | 'all';
  airline?: string;
}) {
  const {
    origin,
    destination,
    destinationCodes,
    viaAirport,
    cabinClass = 'economy',
    directFlightsOnly = false,
    maxPrice,
    timeOfDay = 'any',
    stops = 'all',
    airline,
    passengers,
  } = params;

  const allFlights = INITIAL_FLIGHTS.map(enrichFlightWithDistance);
  const paxCount = Math.max(1, (passengers?.adults || 1) + (passengers?.children || 0) + (passengers?.infants || 0));
  const targetDestSet = new Set(
    (destinationCodes && destinationCodes.length > 0 ? destinationCodes : destination ? [destination] : []).map((c) =>
      c.toUpperCase()
    )
  );

  let directMatches = allFlights.filter((f) => {
    const originMatch = !origin || f.departureAirport === origin;
    const destMatch = targetDestSet.size === 0 || targetDestSet.has(f.arrivalAirport);
    const viaMatch = !viaAirport || f.stopAirport === viaAirport || (f.viaAirports || []).includes(viaAirport);
    return originMatch && destMatch && viaMatch;
  });

  let connectingRoutes: Flight[] = [];
  let isConnectingItinerary = false;
  let connectingExplanation = '';

  if (origin && targetDestSet.size > 0 && !targetDestSet.has(origin) && !directFlightsOnly) {
    const candidateHubs = viaAirport ? [viaAirport] : ['HYD', 'DEL', 'BLR', 'BOM', 'MAA', 'DXB'];

    for (const targetDest of Array.from(targetDestSet)) {
      for (const hub of candidateHubs) {
        if (hub === origin || hub === targetDest) continue;
        const leg1 = allFlights.find((f) => f.departureAirport === origin && f.arrivalAirport === hub);
        const leg2 = allFlights.find((f) => f.departureAirport === hub && f.arrivalAirport === targetDest);
        if (leg1 && leg2) {
          connectingRoutes.push(enrichFlightWithDistance(synthesizeConnectingFlight(leg1, leg2, hub)));
        }
      }
    }

    // If user requested a specific viaAirport or no direct flight exists, surface connecting itineraries
    if (viaAirport && connectingRoutes.length > 0) {
      directMatches = [];
      isConnectingItinerary = true;
      connectingExplanation = `Showing connecting itineraries from ${origin} to ${destination} via ${viaAirport}.`;
    } else if (directMatches.length === 0 && connectingRoutes.length > 0) {
      isConnectingItinerary = true;
      const hubCodes = Array.from(new Set(connectingRoutes.map((r) => r.stopAirport).filter(Boolean))).join(', ');
      connectingExplanation = `No non-stop flight is scheduled between ${origin} and ${destination}. Showing connecting itineraries via ${hubCodes}.`;
    } else if (directMatches.length === 0 && connectingRoutes.length === 0) {
      // Synthesize a clearly labelled estimated route distance fallback only if both airports exist
      const oApt = AIRPORTS.find((a) => a.code === origin);
      const dApt = AIRPORTS.find((a) => a.code === destination);
      if (oApt && dApt) {
        const km = haversineDistanceKm(oApt.lat, oApt.lng, dApt.lat, dApt.lng);
        const estMinutes = Math.max(60, Math.round((km / 760) * 60) + 45);
        connectingExplanation = `No direct or 1-stop schedule exists in the demo timetable between ${origin} and ${destination}. Showing closest available SkyWings network routes.`;
        void estMinutes;
      }
    }
  }

  let finalFlights: Flight[] =
    directMatches.length > 0
      ? [...directMatches, ...connectingRoutes.filter(() => !directFlightsOnly).slice(0, 2)]
      : connectingRoutes.length > 0
      ? connectingRoutes
      : allFlights.filter((f) => (!origin || f.departureAirport === origin) || (!destination || f.arrivalAirport === destination)).slice(0, 8);

  if (finalFlights.length === 0) {
    finalFlights = allFlights.slice(0, 8);
  }

  // Apply additional filters
  if (directFlightsOnly) {
    finalFlights = finalFlights.filter((f) => f.stops === 0);
  }
  if (stops !== 'all' && typeof stops === 'number') {
    finalFlights = finalFlights.filter((f) => f.stops === stops);
  }
  if (airline && airline !== 'all') {
    finalFlights = finalFlights.filter((f) => f.airlineName === airline);
  }
  if (typeof maxPrice === 'number' && maxPrice > 0) {
    finalFlights = finalFlights.filter((f) => (f.prices[cabinClass] || f.prices.economy) <= maxPrice);
  }
  if (timeOfDay !== 'any') {
    finalFlights = finalFlights.filter((f) => {
      const hour = parseInt(f.departureTime.split(':')[0], 10) || 0;
      if (timeOfDay === 'morning') return hour >= 5 && hour < 12;
      if (timeOfDay === 'afternoon') return hour >= 12 && hour < 17;
      if (timeOfDay === 'evening') return hour >= 17 && hour < 22;
      if (timeOfDay === 'night') return hour >= 22 || hour < 5;
      return true;
    });
  }

  const sortedByPrice = [...finalFlights].sort((a, b) => (a.prices[cabinClass] || a.prices.economy) - (b.prices[cabinClass] || b.prices.economy));
  const sortedBySpeed = [...finalFlights].sort((a, b) => a.durationMinutes - b.durationMinutes);

  // Best overall combines normalized price + duration + fewer stops
  const minPriceVal = sortedByPrice[0]?.prices[cabinClass] || 1;
  const minDurVal = sortedBySpeed[0]?.durationMinutes || 1;
  const sortedByBest = [...finalFlights].sort((a, b) => {
    const scoreA = ((a.prices[cabinClass] || a.prices.economy) / minPriceVal) * 0.55 + (a.durationMinutes / minDurVal) * 0.35 + a.stops * 0.1;
    const scoreB = ((b.prices[cabinClass] || b.prices.economy) / minPriceVal) * 0.55 + (b.durationMinutes / minDurVal) * 0.35 + b.stops * 0.1;
    return scoreA - scoreB;
  });

  const cheapest = sortedByPrice[0];
  const fastest = sortedBySpeed[0];
  const bestOverall = sortedByBest[0];

  // Record in search analytics ledger
  serverLedger.searchHistory.unshift({
    id: `srch_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    origin,
    destination,
    viaAirport,
    cabinClass,
    passengersCount: paxCount,
    resultCount: finalFlights.length,
    timestamp: new Date().toISOString(),
  });
  if (serverLedger.searchHistory.length > 100) {
    serverLedger.searchHistory = serverLedger.searchHistory.slice(0, 100);
  }

  const hasLiveFlightKey = Boolean(process.env.FLIGHT_API_KEY);
  const cabinKeys: CabinClass[] = ['economy', 'premiumEconomy', 'business', 'firstClass'];
  const cabinStartingFares: Record<CabinClass, { available: boolean; startingFare: number | null; flightsCount: number }> = {
    economy: { available: false, startingFare: null, flightsCount: 0 },
    premiumEconomy: { available: false, startingFare: null, flightsCount: 0 },
    business: { available: false, startingFare: null, flightsCount: 0 },
    firstClass: { available: false, startingFare: null, flightsCount: 0 },
  };
  for (const cls of cabinKeys) {
    const eligible = finalFlights.filter(
      (f) => (f.availableSeats?.[cls] ?? 0) >= paxCount && (f.prices?.[cls] ?? 0) > 0
    );
    if (eligible.length > 0) {
      const minFare = Math.min(...eligible.map((f) => f.prices[cls]));
      cabinStartingFares[cls] = {
        available: true,
        startingFare: minFare,
        flightsCount: eligible.length,
      };
    }
  }

  return {
    results: finalFlights,
    totalCount: finalFlights.length,
    totalAirportsInDb: AIRPORTS.length,
    origin,
    destination,
    destinationCodes: Array.from(targetDestSet),
    viaAirport,
    isConnectingItinerary,
    connectingExplanation,
    cabinStartingFares,
    recommendations: {
      cheapest: cheapest ? { flightId: cheapest.id, flightNumber: cheapest.flightNumber, price: cheapest.prices[cabinClass] || cheapest.prices.economy } : null,
      fastest: fastest ? { flightId: fastest.id, flightNumber: fastest.flightNumber, duration: fastest.duration } : null,
      bestOverall: bestOverall ? { flightId: bestOverall.id, flightNumber: bestOverall.flightNumber, price: bestOverall.prices[cabinClass] || bestOverall.prices.economy, duration: bestOverall.duration } : null,
    },
    providerInfo: {
      provider: hasLiveFlightKey ? 'Live Aviation Feed (Configured)' : 'Demo Data — SkyWings Sample Schedule',
      mode: hasLiveFlightKey ? 'live' : 'demo',
      disclaimer: hasLiveFlightKey
        ? 'Connected to live carrier schedule feed.'
        : 'Demo Data: sample schedules and INR fares for demonstration only. Not bookable live airline inventory. Add FLIGHT_API_KEY for live GDS data.',
    },
  };
}

export function recheckFlightFare(params: {
  flightId: string;
  origin?: string;
  destination?: string;
  cabinClass: CabinClass;
  passengersCount: number;
  expectedUnitFare?: number;
}) {
  const { flightId, cabinClass, passengersCount, expectedUnitFare } = params;
  const pax = Math.max(1, Number(passengersCount || 1));
  const hasLiveFlightKey = Boolean(process.env.FLIGHT_API_KEY);

  let found: Flight | undefined = INITIAL_FLIGHTS.find((f) => f.id === flightId);
  if (!found && flightId.startsWith('SW-CONN-')) {
    // Format: SW-CONN-<leg1Number>-<leg2Number>
    const rest = flightId.replace('SW-CONN-', '');
    const parts = rest.split('-');
    if (parts.length >= 2) {
      const leg1No = parts.slice(0, parts.length / 2).join('-');
      const leg2No = parts.slice(parts.length / 2).join('-');
      const leg1 = INITIAL_FLIGHTS.find((f) => f.flightNumber === leg1No);
      const leg2 = INITIAL_FLIGHTS.find((f) => f.flightNumber === leg2No);
      if (leg1 && leg2) {
        found = synthesizeConnectingFlight(leg1, leg2, leg1.arrivalAirport);
      }
    }
  }

  if (!found) {
    return {
      available: false,
      unavailableReason: 'Selected flight offer is no longer present in the schedule dataset.',
      mode: hasLiveFlightKey ? 'live' : 'demo',
      provider: hasLiveFlightKey ? 'Live Aviation Feed' : 'Demo Data — SkyWings Sample Schedule',
    };
  }

  const enriched = enrichFlightWithDistance(found);
  const seatsLeft = enriched.availableSeats?.[cabinClass] ?? 0;
  const unitFare = enriched.prices?.[cabinClass] ?? 0;

  if (unitFare <= 0 || seatsLeft < pax) {
    return {
      available: false,
      unavailableReason:
        unitFare <= 0
          ? `${cabinClass} class is not offered on flight ${enriched.flightNumber}.`
          : `Only ${seatsLeft} seat(s) left in ${cabinClass} class (need ${pax}).`,
      flight: enriched,
      cabinClass,
      seatsLeft,
      unitFare,
      distanceKm: enriched.distanceKm,
      fareChanged: false,
      mode: hasLiveFlightKey ? 'live' : 'demo',
      provider: hasLiveFlightKey ? 'Live Aviation Feed' : 'Demo Data — SkyWings Sample Schedule',
    };
  }

  const fareChanged = typeof expectedUnitFare === 'number' && expectedUnitFare > 0 && expectedUnitFare !== unitFare;

  return {
    available: true,
    flight: enriched,
    cabinClass,
    seatsLeft,
    unitFare,
    totalBaseFare: unitFare * pax,
    distanceKm: enriched.distanceKm,
    fareChanged,
    previousUnitFare: expectedUnitFare,
    mode: hasLiveFlightKey ? 'live' : 'demo',
    provider: hasLiveFlightKey ? 'Live Aviation Feed' : 'Demo Data — SkyWings Sample Schedule',
    checkedAt: new Date().toISOString(),
    disclaimer: hasLiveFlightKey
      ? 'Fare and seats rechecked against live provider.'
      : 'Demo Data recheck complete (sample inventory; not a live airline hold).',
  };
}

// Parse natural-language travel request into structured search params
export function parseNaturalLanguageFlightQuery(rawText: string) {
  const q = rawText.toLowerCase();
  let origin: string | undefined;
  let destination: string | undefined;
  let viaAirport: string | undefined;
  let cabinClass: CabinClass = 'economy';
  let budgetMaxInr: number | undefined;
  let timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night' | 'any' = 'any';
  let adults = 1;
  let directFlightsOnly = false;

  const airportKeywords: { code: string; terms: string[] }[] = [
    { code: 'TIR', terms: ['tirupati', 'tirupathi', 'thirupati', 'tir'] },
    { code: 'CDP', terms: ['kadapa', 'cuddapah', 'cdp'] },
    { code: 'KJB', terms: ['kurnool', 'kjb'] },
    { code: 'RJA', terms: ['rajahmundry', 'rja'] },
    { code: 'VGA', terms: ['vijayawada', 'vga'] },
    { code: 'VTZ', terms: ['visakhapatnam', 'vizag', 'vtz'] },
    { code: 'HYD', terms: ['hyderabad', 'hyd'] },
    { code: 'DEL', terms: ['delhi', 'new delhi', 'del'] },
    { code: 'BOM', terms: ['mumbai', 'bombay', 'bom'] },
    { code: 'BLR', terms: ['bengaluru', 'bangalore', 'blr'] },
    { code: 'MAA', terms: ['chennai', 'madras', 'maa'] },
    { code: 'CCU', terms: ['kolkata', 'ccu'] },
    { code: 'GOI', terms: ['goa', 'goi'] },
    { code: 'COK', terms: ['kochi', 'cochin', 'cok'] },
    { code: 'DXB', terms: ['dubai', 'dxb'] },
    { code: 'LHR', terms: ['london', 'heathrow', 'lhr'] },
    { code: 'SIN', terms: ['singapore', 'sin'] },
    { code: 'JFK', terms: ['new york', 'nyc', 'jfk'] },
    { code: 'CDG', terms: ['paris', 'cdg'] },
    { code: 'BKK', terms: ['bangkok', 'bkk'] },
    { code: 'DOH', terms: ['doha', 'doh'] },
    { code: 'FRA', terms: ['frankfurt', 'fra'] },
    { code: 'HND', terms: ['tokyo', 'haneda', 'hnd'] },
    { code: 'SYD', terms: ['sydney', 'syd'] },
  ];

  // Detect via airport first
  const viaMatch = q.match(/\bvia\s+([a-z\s]{3,20}?)(?:\s+under|\s+below|\s+for|\s+in|\s+on|$)/);
  if (viaMatch) {
    const chunk = viaMatch[1].trim();
    const hit = airportKeywords.find((k) => k.terms.some((t) => chunk.includes(t)));
    if (hit) viaAirport = hit.code;
  }

  // Detect "from X to Y"
  const routeMatch = q.match(/from\s+([a-z\s]{2,22}?)\s+to\s+([a-z\s]{2,22}?)(?:\s+via|\s+for|\s+under|\s+below|\s+in|\s+on|\s*$)/);
  if (routeMatch) {
    const fromPart = routeMatch[1].trim();
    const toPart = routeMatch[2].trim();
    origin = airportKeywords.find((k) => k.terms.some((t) => fromPart.includes(t)))?.code;
    destination = airportKeywords.find((k) => k.terms.some((t) => toPart.includes(t)))?.code;
  } else {
    // Fallback positional scan
    const found: { code: string; idx: number }[] = [];
    for (const k of airportKeywords) {
      for (const term of k.terms) {
        const re = new RegExp(`\\b${term}\\b`);
        const m = re.exec(q);
        if (m && k.code !== viaAirport) {
          found.push({ code: k.code, idx: m.index });
          break;
        }
      }
    }
    found.sort((a, b) => a.idx - b.idx);
    if (found.length >= 1) origin = found[0].code;
    if (found.length >= 2) destination = found[1].code;
  }

  // Passenger count
  const wordNumbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const paxMatch = q.match(/\b(\d+|one|two|three|four|five|six)\s+(?:passenger|passengers|people|traveler|travelers|pax|adults?)\b/);
  if (paxMatch) {
    const raw = paxMatch[1];
    adults = wordNumbers[raw] || Math.min(9, Math.max(1, parseInt(raw, 10) || 1));
  }

  // Budget under ₹X
  const budgetMatch = q.match(/(?:under|below|less than|max)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/);
  if (budgetMatch) {
    budgetMaxInr = parseInt(budgetMatch[1].replace(/,/g, ''), 10) || undefined;
  }

  // Time of day
  if (q.includes('morning')) timeOfDay = 'morning';
  else if (q.includes('afternoon')) timeOfDay = 'afternoon';
  else if (q.includes('evening')) timeOfDay = 'evening';
  else if (q.includes('night') || q.includes('red-eye')) timeOfDay = 'night';

  // Cabin class
  if (q.includes('first class')) cabinClass = 'firstClass';
  else if (q.includes('business')) cabinClass = 'business';
  else if (q.includes('premium economy') || q.includes('premium')) cabinClass = 'premiumEconomy';

  if (q.includes('direct') || q.includes('non-stop') || q.includes('nonstop')) {
    directFlightsOnly = true;
  }

  return { origin, destination, viaAirport, cabinClass, budgetMaxInr, timeOfDay, adults, directFlightsOnly };
}

export function validateOffer(code: string, bookingValue: number) {
  const normalized = code.trim().toUpperCase();
  const offer = serverLedger.offers.find((o) => o.code.toUpperCase() === normalized);
  if (!offer) {
    return { valid: false, message: `Coupon "${normalized}" was not found.` };
  }

  const today = new Date().toISOString().split('T')[0];
  if (offer.validTill && offer.validTill < today) {
    return { valid: false, message: `Coupon "${offer.code}" expired on ${offer.validTill}.`, offer };
  }

  const minVal = offer.minBookingValue || 0;
  if (bookingValue > 0 && bookingValue < minVal) {
    return {
      valid: false,
      message: `Minimum booking value of ₹${minVal.toLocaleString('en-IN')} required for ${offer.code}.`,
      offer,
    };
  }

  const rawDiscount = Math.round((bookingValue * offer.discountPercent) / 100);
  const discountAmount = Math.min(offer.maxDiscount, rawDiscount);

  return {
    valid: true,
    offer,
    discountAmount,
    message: `${offer.code} applied (${offer.discountPercent}% off, up to ₹${offer.maxDiscount.toLocaleString('en-IN')}).`,
  };
}
