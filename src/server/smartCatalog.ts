// Server-side TTL cache, global airport statistics, destinations catalog,
// route calculator, and smart AI intent detector.
import { AIRPORTS, INITIAL_FLIGHTS } from '../data/mockData';
import {
  DESTINATION_METADATA,
  DestinationMetadata,
  getDestinationMetadata,
  getLocalTimeForTimezone,
} from '../data/destinationMetadata';
import { Airport, CabinClass } from '../types';

export interface ManagedAirport extends Airport {
  scheduledService: boolean;
  providerAvailable: boolean;
  dataSource: string;
  updatedAt: string;
}

export interface UserPreferenceRecord {
  userId: string;
  preferredLanguage: string;
  preferredCurrency: string;
  preferredCabinClass: CabinClass;
  updatedAt: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class ServerTtlCache {
  private store = new Map<string, CacheEntry<any>>();
  public hits = 0;
  public misses = 0;
  public totalQueries = 0;
  public totalLatencyMs = 0;

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }
    this.hits++;
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs = 60_000): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  clearPrefix(prefix?: string): void {
    if (!prefix) {
      this.store.clear();
      return;
    }
    for (const k of Array.from(this.store.keys())) {
      if (k.startsWith(prefix)) this.store.delete(k);
    }
  }

  recordLatency(ms: number): void {
    this.totalQueries++;
    this.totalLatencyMs += ms;
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      entries: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRatePercent: total > 0 ? Math.round((this.hits / total) * 100) : 0,
      avgQueryMs: this.totalQueries > 0 ? Number((this.totalLatencyMs / this.totalQueries).toFixed(2)) : 0,
      totalQueries: this.totalQueries,
    };
  }
}

export const catalogCache = new ServerTtlCache();

// Runtime mutable airport & destination catalogs (seeded from mockData + metadata)
export const managedAirports: ManagedAirport[] = AIRPORTS.map((apt) => {
  const meta = getDestinationMetadata(apt.code);
  return {
    ...apt,
    scheduledService: meta?.scheduledService ?? true,
    providerAvailable:
      meta?.providerAvailable ??
      INITIAL_FLIGHTS.some((f) => f.departureAirport === apt.code || f.arrivalAirport === apt.code),
    dataSource: meta?.dataSource || 'OurAirports Reference Directory',
    updatedAt: new Date().toISOString(),
  };
});

export const managedDestinations = new Map<string, DestinationMetadata>(
  Object.entries(DESTINATION_METADATA).map(([k, v]) => [k, { ...v }])
);

export const userPreferencesLedger = new Map<string, UserPreferenceRecord>();

export const EXTRA_CITY_ALIASES: Record<string, string[]> = {
  TIR: ['tirupathi', 'thirupathi', 'thirupati', 'tirumala', 'renigunta'],
  BLR: ['bangalore', 'bengalooru', 'kempegowda'],
  MAA: ['madras', 'marina'],
  BOM: ['bombay', 'chhatrapati shivaji'],
  CCU: ['calcutta', 'dum dum'],
  COK: ['cochin', 'nedumbassery'],
  VTZ: ['vizag', 'vishakapatnam', 'vishakhapatnam'],
  VGA: ['bezawada', 'gannavaram'],
  CDP: ['cuddapah'],
  KJB: ['orvakal'],
  RJA: ['rajamahendravaram'],
  DXB: ['dubei', 'uae', 'burj khalifa'],
  LHR: ['heathrow', 'uk', 'london'],
  LGW: ['gatwick', 'uk', 'london'],
  CDG: ['paris', 'charles de gaulle', 'roissy'],
  JFK: ['nyc', 'newyork', 'usa', 'manhattan'],
  EWR: ['newark', 'nyc', 'new york'],
  DEL: ['new delhi', 'indira gandhi', 'ncr'],
  HYD: ['shamshabad', 'secunderabad', 'rajiv gandhi'],
  GOI: ['dabolim', 'mopa', 'panaji'],
  HND: ['tokyo', 'haneda', 'japan'],
  SYD: ['sydney', 'kingsford smith', 'australia'],
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function getAirportStats() {
  const cached = catalogCache.get<any>('airports:stats');
  if (cached) return cached;

  const countriesSet = new Set(managedAirports.map((a) => a.country));
  const stats = {
    totalAirports: managedAirports.length,
    scheduledServiceCount: managedAirports.filter((a) => a.scheduledService).length,
    internationalCount: managedAirports.filter((a) => a.airportType === 'international').length,
    domesticCount: managedAirports.filter((a) => a.airportType === 'domestic').length,
    regionalCount: managedAirports.filter((a) => a.airportType === 'regional').length,
    andhraPradeshCount: managedAirports.filter((a) => a.state === 'Andhra Pradesh').length,
    countriesCount: countriesSet.size,
    providerAvailableCount: managedAirports.filter((a) => a.providerAvailable).length,
    dataSources: Array.from(new Set(managedAirports.map((a) => a.dataSource))),
    calculatedAt: new Date().toISOString(),
  };

  catalogCache.set('airports:stats', stats, 120_000);
  return stats;
}

export function searchAirportsPaginated(params: {
  q?: string;
  type?: string;
  country?: string;
  providerOnly?: boolean;
  page?: number;
  limit?: number;
}) {
  const start = Date.now();
  const q = (params.q || '').trim().toLowerCase();
  const type = (params.type || 'all').toLowerCase();
  const country = (params.country || 'all').trim();
  const providerOnly = Boolean(params.providerOnly);
  const page = Math.max(1, Number(params.page || 1));
  const limit = Math.min(100, Math.max(1, Number(params.limit || 12)));

  const cacheKey = `airports:list:${q}|${type}|${country}|${providerOnly}|${page}|${limit}`;
  const cached = catalogCache.get<any>(cacheKey);
  if (cached) {
    catalogCache.recordLatency(Date.now() - start);
    return { ...cached, cached: true };
  }

  let list = managedAirports;

  if (q) {
    list = list.filter((a) => {
      const aliases = EXTRA_CITY_ALIASES[a.code] || [];
      const fields = [a.code, a.icaoCode, a.city, a.name, a.country, a.state || '', ...aliases].map((f) =>
        f.toLowerCase()
      );
      return fields.some((f) => f.includes(q) || (q.includes(f) && f.length >= 3));
    });
  }

  if (type === 'andhra') {
    list = list.filter((a) => a.state === 'Andhra Pradesh');
  } else if (type === 'international' || type === 'domestic' || type === 'regional') {
    list = list.filter((a) => a.airportType === type);
  }

  if (country && country.toLowerCase() !== 'all') {
    list = list.filter((a) => a.country.toLowerCase() === country.toLowerCase());
  }

  if (providerOnly) {
    list = list.filter((a) => a.providerAvailable);
  }

  const totalFiltered = list.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;
  const paged = list.slice(offset, offset + limit);

  const countries = Array.from(new Set(managedAirports.map((a) => a.country))).sort();

  const result = {
    airports: paged,
    totalCount: managedAirports.length,
    totalFiltered,
    returnedCount: paged.length,
    page: safePage,
    limit,
    totalPages,
    countries,
    cached: false,
  };

  catalogCache.set(cacheKey, result, 60_000);
  catalogCache.recordLatency(Date.now() - start);
  return result;
}

export function getAirportMapPoints(params?: { country?: string; type?: string }) {
  const cacheKey = `airports:map:${params?.country || 'all'}|${params?.type || 'all'}`;
  const cached = catalogCache.get<any>(cacheKey);
  if (cached) return cached;

  let list = managedAirports;
  if (params?.country && params.country !== 'all') {
    list = list.filter((a) => a.country.toLowerCase() === params.country!.toLowerCase());
  }
  if (params?.type && params.type !== 'all') {
    if (params.type === 'andhra') list = list.filter((a) => a.state === 'Andhra Pradesh');
    else list = list.filter((a) => a.airportType === params.type);
  }

  const result = {
    points: list.map((a) => ({
      code: a.code,
      icaoCode: a.icaoCode,
      name: a.name,
      city: a.city,
      state: a.state,
      country: a.country,
      lat: a.lat,
      lng: a.lng,
      airportType: a.airportType,
      scheduledService: a.scheduledService,
      providerAvailable: a.providerAvailable,
    })),
    totalPoints: list.length,
    calculatedAt: new Date().toISOString(),
  };

  catalogCache.set(cacheKey, result, 120_000);
  return result;
}

export function buildDestinationRecord(airport: ManagedAirport) {
  const meta = managedDestinations.get(airport.code);
  const matchingFlights = INITIAL_FLIGHTS.filter(
    (f) => f.arrivalAirport === airport.code || f.departureAirport === airport.code
  );
  const inboundFlights = INITIAL_FLIGHTS.filter((f) => f.arrivalAirport === airport.code);
  const minFare =
    inboundFlights.length > 0
      ? Math.min(...inboundFlights.map((f) => f.prices.economy))
      : meta?.startingFareInr ?? null;

  return {
    airportCode: airport.code,
    icaoCode: airport.icaoCode,
    airportName: airport.name,
    city: airport.city,
    state: airport.state || meta?.state || null,
    country: airport.country,
    countryCode: airport.countryCode,
    lat: airport.lat,
    lng: airport.lng,
    timezone: airport.timezone,
    localTime: getLocalTimeForTimezone(airport.timezone),
    airportType: airport.airportType,
    scheduledService: airport.scheduledService,
    providerAvailable: airport.providerAvailable,
    landmarkLabel: meta?.landmarkLabel || `${airport.city} Gateway`,
    description: meta?.description || `Flights and directory information for ${airport.name}, ${airport.city}.`,
    attractions: meta?.attractions || [],
    suggestedLanguages: meta?.suggestedLanguages || [{ code: 'en', name: 'English', nativeName: 'English' }],
    weatherSummary: meta?.weatherSummary || null,
    startingFareInr: minFare,
    availableFlightsCount: inboundFlights.length,
    totalConnectedRoutes: matchingFlights.length,
    imageAttribution: meta?.imageAttribution || 'SkyWings Platform Asset',
    imageLicense: meta?.imageLicense || 'SkyWings Platform Asset',
    dataSource: meta?.dataSource || airport.dataSource,
    updatedAt: airport.updatedAt,
  };
}

export function listDestinations(params?: { q?: string; limit?: number; featuredOnly?: boolean }) {
  const q = (params?.q || '').trim().toLowerCase();
  const cacheKey = `destinations:list:${q}|${params?.limit || 'all'}|${Boolean(params?.featuredOnly)}`;
  const cached = catalogCache.get<any>(cacheKey);
  if (cached) return cached;

  const PRIORITY = ['BLR', 'BOM', 'DEL', 'HYD', 'MAA', 'TIR', 'CCU', 'GOI', 'COK', 'DXB', 'LHR', 'CDG', 'JFK', 'SIN', 'HND', 'SYD'];
  const priorityRank = (code: string) => {
    const idx = PRIORITY.indexOf(code);
    return idx === -1 ? 999 : idx;
  };

  let items = [...managedAirports]
    .sort((a, b) => priorityRank(a.code) - priorityRank(b.code))
    .map(buildDestinationRecord);

  if (q) {
    items = items.filter((d) => {
      const aliases = EXTRA_CITY_ALIASES[d.airportCode] || [];
      return [
        d.airportCode,
        d.icaoCode,
        d.city,
        d.country,
        d.state || '',
        d.airportName,
        ...aliases,
        ...d.suggestedLanguages.map((l) => l.name),
      ].some((f) => f.toLowerCase().includes(q));
    });
  }

  if (params?.featuredOnly) {
    items = items.filter((d) => PRIORITY.includes(d.airportCode));
  }

  const totalCount = items.length;
  if (params?.limit && params.limit > 0) {
    items = items.slice(0, params.limit);
  }

  const result = {
    destinations: items,
    totalCount,
    returnedCount: items.length,
    mode: process.env.FLIGHT_API_KEY ? 'live' : 'demo',
  };

  catalogCache.set(cacheKey, result, 60_000);
  return result;
}

export function getDestinationDetail(code: string) {
  const upper = code.trim().toUpperCase();
  const cacheKey = `destinations:detail:${upper}`;
  const cached = catalogCache.get<any>(cacheKey);
  if (cached) {
    // Refresh live local time dynamically
    return { ...cached, localTime: getLocalTimeForTimezone(cached.timezone) };
  }

  const airport = managedAirports.find((a) => a.code === upper || a.icaoCode === upper);
  if (!airport) return null;

  const detail = buildDestinationRecord(airport);
  catalogCache.set(cacheKey, detail, 60_000);
  return detail;
}

export function calculateRouteSummary(fromCode: string, toCode: string, cabinClass: CabinClass = 'economy') {
  const from = managedAirports.find((a) => a.code === fromCode.toUpperCase());
  const to = managedAirports.find((a) => a.code === toCode.toUpperCase());
  if (!from || !to) return null;

  const distanceKm = haversineKm(from.lat, from.lng, to.lat, to.lng);

  // Direct matches in demo catalog
  const direct = INITIAL_FLIGHTS.filter((f) => f.departureAirport === from.code && f.arrivalAirport === to.code);
  const viaHubs: string[] = [];
  let minDurationMinutes: number | null = null;
  let startingFareInr: number | null = null;
  let hasDirect = direct.length > 0;

  if (direct.length > 0) {
    minDurationMinutes = Math.min(...direct.map((f) => f.durationMinutes));
    startingFareInr = Math.min(...direct.map((f) => f.prices[cabinClass] || f.prices.economy));
  } else {
    // Check 1-stop connecting options via major hubs
    const candidateHubs = ['HYD', 'DEL', 'BLR', 'BOM', 'MAA', 'DXB'];
    const connFares: number[] = [];
    const connDurations: number[] = [];

    for (const hub of candidateHubs) {
      if (hub === from.code || hub === to.code) continue;
      const l1 = INITIAL_FLIGHTS.find((f) => f.departureAirport === from.code && f.arrivalAirport === hub);
      const l2 = INITIAL_FLIGHTS.find((f) => f.departureAirport === hub && f.arrivalAirport === to.code);
      if (l1 && l2) {
        viaHubs.push(hub);
        connFares.push((l1.prices[cabinClass] || l1.prices.economy) + (l2.prices[cabinClass] || l2.prices.economy));
        connDurations.push(l1.durationMinutes + l2.durationMinutes + 120);
      }
    }

    if (connFares.length > 0) {
      startingFareInr = Math.min(...connFares);
      minDurationMinutes = Math.min(...connDurations);
    }
  }

  // Fallback estimated flight time from great-circle distance if route not in sample schedule
  const estimatedMinutes = minDurationMinutes ?? Math.max(55, Math.round((distanceKm / 760) * 60) + 35);
  const estHours = Math.floor(estimatedMinutes / 60);
  const estMins = estimatedMinutes % 60;

  const fromDetail = buildDestinationRecord(from);
  const toDetail = buildDestinationRecord(to);

  return {
    origin: fromDetail,
    destination: toDetail,
    distanceKm,
    isDirect: hasDirect,
    stopsLabel: hasDirect ? 'Direct' : viaHubs.length > 0 ? '1 Stop (Connecting)' : 'Estimated Corridor',
    viaAirports: viaHubs,
    durationMinutes: estimatedMinutes,
    durationLabel: `${estHours}h ${estMins}m`,
    isScheduledDuration: minDurationMinutes !== null,
    cabinClass,
    startingFareInr,
    isDemoFare: !Boolean(process.env.FLIGHT_API_KEY),
    calculatedAt: new Date().toISOString(),
  };
}

export function detectSmartAiIntent(rawText: string) {
  const q = rawText.toLowerCase();
  const isAttractionQuery = /\b(popular places|attractions|things to do|places to visit|near|sightseeing|tourist)\b/.test(q);
  const isLanguageQuestion = /\b(which languages|what languages|languages.*used|languages.*spoken|local language)\b/.test(q);

  // Check if user requested a response in a specific language (e.g. "in Telugu")
  const langTriggers: Record<string, string> = {
    telugu: 'te',
    hindi: 'hi',
    tamil: 'ta',
    kannada: 'kn',
    malayalam: 'ml',
    bengali: 'bn',
    marathi: 'mr',
    gujarati: 'gu',
    punjabi: 'pa',
    urdu: 'ur',
    arabic: 'ar',
    french: 'fr',
    german: 'de',
    spanish: 'es',
    portuguese: 'pt',
    japanese: 'ja',
    korean: 'ko',
    chinese: 'zh',
    russian: 'ru',
    english: 'en',
  };

  let requestedLanguageCode: string | undefined;
  for (const [name, code] of Object.entries(langTriggers)) {
    if (new RegExp(`\\bin\\s+${name}\\b`).test(q)) {
      requestedLanguageCode = code;
      break;
    }
  }

  // Match any airport/city mentioned in text
  let matchedAirportCode: string | undefined;
  for (const apt of managedAirports) {
    const terms = [apt.city.toLowerCase(), apt.code.toLowerCase(), ...(EXTRA_CITY_ALIASES[apt.code] || [])];
    if (terms.some((t) => t.length >= 3 && q.includes(t))) {
      matchedAirportCode = apt.code;
      break;
    }
  }

  return {
    intent: isLanguageQuestion ? 'languages' : isAttractionQuery ? 'attractions' : 'flight_search',
    requestedLanguageCode,
    matchedAirportCode,
  };
}
