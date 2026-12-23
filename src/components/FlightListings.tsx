import React, { useState, useMemo, useEffect } from 'react';
import {
  Plane,
  Clock,
  Filter,
  ChevronRight,
  Check,
  Info,
  Luggage,
  Utensils,
  Compass,
  AlertCircle,
  MapPin,
  X,
  ArrowRight,
  Award,
} from 'lucide-react';
import { CabinClass, Flight, SearchQuery } from '../types';
import { storage } from '../services/storage';
import { useLanguage } from '../context/LanguageContext';

interface FlightListingsProps {
  searchQuery: SearchQuery;
  onSelectFlight: (flight: Flight, selectedClass: CabinClass) => void;
  onOpenRouteMap: (flight: Flight) => void;
}

const CABIN_INFO: Record<CabinClass, { label: string; baggage: string; meal: string; seat: string; changes: string }> = {
  economy: {
    label: 'Economy',
    baggage: '15 kg check-in • 7 kg cabin (Domestic) / 23 kg check-in (Intl)',
    meal: 'Standard meal service included',
    seat: 'Standard ergonomic seat with USB charging',
    changes: 'Date change fee applies; refundable with fee',
  },
  premiumEconomy: {
    label: 'Premium Economy',
    baggage: '20 kg check-in • 10 kg cabin (Domestic) / 30 kg check-in (Intl)',
    meal: 'Enhanced meal and beverage selection',
    seat: 'Extra legroom cabin and priority boarding',
    changes: 'Reduced change fee; partial refund eligible',
  },
  business: {
    label: 'Business Class',
    baggage: '35 kg check-in • 12 kg cabin (Domestic) / 40 kg check-in (Intl)',
    meal: 'Multi-course cabin dining',
    seat: 'Wide lie-flat seat with lounge access',
    changes: 'Flexible changes and priority support',
  },
  firstClass: {
    label: 'First Class',
    baggage: '50 kg check-in • 15 kg cabin',
    meal: 'Private dining service on request',
    seat: 'Enclosed suite with dedicated lounge access',
    changes: 'Complimentary date changes and priority refund',
  },
};

export const FlightListings: React.FC<FlightListingsProps> = ({
  searchQuery,
  onSelectFlight,
  onOpenRouteMap,
}) => {
  const { formatPrice } = useLanguage();
  const airports = storage.getAirports();

  const [selectedClassFilter, setSelectedClassFilter] = useState<CabinClass>(searchQuery.cabinClass || 'economy');
  const [maxPrice, setMaxPrice] = useState<number>(searchQuery.budgetMaxInr || 300000);
  const [selectedStops, setSelectedStops] = useState<number | 'all'>(
    searchQuery.directFlightsOnly ? 0 : searchQuery.maxStops !== undefined ? searchQuery.maxStops : 'all'
  );
  const [selectedAirline, setSelectedAirline] = useState<string>('all');
  const [departureTimeFilter, setDepartureTimeFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening' | 'night'>(
    searchQuery.timeOfDay && searchQuery.timeOfDay !== 'any' ? searchQuery.timeOfDay : 'all'
  );
  const [arrivalTimeFilter, setArrivalTimeFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening' | 'night'>('all');
  const [sortBy, setSortBy] = useState<'cheapest' | 'fastest' | 'best' | 'earliest'>('best');
  const [detailsFlight, setDetailsFlight] = useState<Flight | null>(null);

  const [backendFlights, setBackendFlights] = useState<Flight[]>([]);
  const [providerInfo, setProviderInfo] = useState<{ provider: string; mode: string; disclaimer: string } | null>(null);
  const [connectingExplanation, setConnectingExplanation] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);

  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setSelectedClassFilter(searchQuery.cabinClass || 'economy');
  }, [searchQuery.cabinClass]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setFetchError(null);

    fetch('/api/flights/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        origin: searchQuery.origin,
        destination: searchQuery.destination,
        viaAirport: searchQuery.preferredVia || undefined,
        departureDate: searchQuery.departureDate,
        returnDate: searchQuery.returnDate,
        tripType: searchQuery.tripType,
        passengers: searchQuery.passengers,
        cabinClass: selectedClassFilter,
        directFlightsOnly: searchQuery.directFlightsOnly,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load flight schedules right now.');
        return res.json();
      })
      .then((data) => {
        if (data.results && Array.isArray(data.results)) {
          setBackendFlights(data.results);
          setProviderInfo(data.providerInfo || null);
          setConnectingExplanation(data.connectingExplanation || '');
        } else {
          setBackendFlights([]);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setFetchError(err.message || 'Flight search failed.');
        setBackendFlights([]);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [
    searchQuery.origin,
    searchQuery.destination,
    searchQuery.preferredVia,
    searchQuery.departureDate,
    searchQuery.returnDate,
    searchQuery.tripType,
    searchQuery.directFlightsOnly,
    searchQuery.passengers.adults,
    searchQuery.passengers.children,
    searchQuery.passengers.infants,
    selectedClassFilter,
    retryTick,
  ]);

  const airlineOptions = useMemo(() => {
    const names = Array.from(new Set(backendFlights.map((f) => f.airlineName))).sort();
    return names;
  }, [backendFlights]);

  const matchTimeSlot = (hhmm: string, slot: 'all' | 'morning' | 'afternoon' | 'evening' | 'night') => {
    if (slot === 'all') return true;
    const hour = parseInt((hhmm || '00').split(':')[0], 10) || 0;
    if (slot === 'morning') return hour >= 5 && hour < 12;
    if (slot === 'afternoon') return hour >= 12 && hour < 17;
    if (slot === 'evening') return hour >= 17 && hour < 21;
    return hour >= 21 || hour < 5;
  };

  const filteredFlights = useMemo(() => {
    return backendFlights.filter((flight) => {
      const price = flight.prices[selectedClassFilter] || flight.prices.economy;
      if (price > maxPrice) return false;
      if (selectedStops !== 'all' && flight.stops !== selectedStops) return false;
      if (selectedAirline !== 'all' && flight.airlineName !== selectedAirline) return false;
      if (!matchTimeSlot(flight.departureTime, departureTimeFilter)) return false;
      if (!matchTimeSlot(flight.arrivalTime, arrivalTimeFilter)) return false;
      return true;
    });
  }, [backendFlights, selectedClassFilter, maxPrice, selectedStops, selectedAirline, departureTimeFilter, arrivalTimeFilter]);

  const sortedFlights = useMemo(() => {
    return [...filteredFlights].sort((a, b) => {
      const priceA = a.prices[selectedClassFilter] || a.prices.economy;
      const priceB = b.prices[selectedClassFilter] || b.prices.economy;
      if (sortBy === 'cheapest') return priceA - priceB;
      if (sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'earliest') return a.departureTime.localeCompare(b.departureTime);
      // Best overall: balance price, duration, and stops
      const scoreA = priceA / 1000 + a.durationMinutes / 30 + a.stops * 8;
      const scoreB = priceB / 1000 + b.durationMinutes / 30 + b.stops * 8;
      return scoreA - scoreB;
    });
  }, [filteredFlights, sortBy, selectedClassFilter]);

  const recommendations = useMemo(() => {
    if (filteredFlights.length === 0) return [];
    const byPrice = [...filteredFlights].sort(
      (a, b) => (a.prices[selectedClassFilter] || a.prices.economy) - (b.prices[selectedClassFilter] || b.prices.economy)
    );
    const bySpeed = [...filteredFlights].sort((a, b) => a.durationMinutes - b.durationMinutes);
    const byScore = [...filteredFlights].sort((a, b) => {
      const sA = (a.prices[selectedClassFilter] || a.prices.economy) / 1000 + a.durationMinutes / 30 + a.stops * 8;
      const sB = (b.prices[selectedClassFilter] || b.prices.economy) / 1000 + b.durationMinutes / 30 + b.stops * 8;
      return sA - sB;
    });

    const items: { label: string; flight: Flight; note: string }[] = [];
    if (byPrice[0]) items.push({ label: 'Cheapest', flight: byPrice[0], note: 'Lowest available fare for this route.' });
    if (bySpeed[0] && bySpeed[0].id !== byPrice[0]?.id) {
      items.push({ label: 'Fastest', flight: bySpeed[0], note: `Shortest travel time (${bySpeed[0].duration}).` });
    }
    if (byScore[0] && byScore[0].id !== byPrice[0]?.id && byScore[0].id !== bySpeed[0]?.id) {
      items.push({ label: 'Best Overall', flight: byScore[0], note: 'Balanced fare, travel time, and fewer stops.' });
    }
    return items;
  }, [filteredFlights, selectedClassFilter]);

  const originAirport = airports.find((a) => a.code === searchQuery.origin);
  const destAirport = airports.find((a) => a.code === searchQuery.destination);
  const isInternationalRoute = originAirport && destAirport ? originAirport.country !== destAirport.country : false;
  const totalPassengers =
    searchQuery.passengers.adults + searchQuery.passengers.children + (searchQuery.passengers.infants || 0);

  const resetFilters = () => {
    setSelectedStops('all');
    setSelectedAirline('all');
    setDepartureTimeFilter('all');
    setArrivalTimeFilter('all');
    setMaxPrice(300000);
    setSortBy('best');
  };

  const FilterPanel = (
    <div className="sw-card rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#0284C7]" />
          <span>Filters</span>
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Cabin Class */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Cabin class</label>
        <div className="space-y-1.5">
          {(['economy', 'premiumEconomy', 'business', 'firstClass'] as CabinClass[]).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setSelectedClassFilter(cls)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between border transition-colors cursor-pointer ${
                selectedClassFilter === cls
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-sky-500 dark:text-[#0B1F3A] dark:border-sky-500'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              <span>{CABIN_INFO[cls].label}</span>
              {selectedClassFilter === cls && <Check className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      </div>

      {/* Stops */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Stops</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all' as const, label: 'Any stops' },
            { id: 0 as const, label: 'Direct' },
            { id: 1 as const, label: '1 Stop' },
            { id: 2 as const, label: '2 Stops' },
          ].map((opt) => (
            <button
              key={String(opt.id)}
              type="button"
              onClick={() => setSelectedStops(opt.id)}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                selectedStops === opt.id
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Airline */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Airline</label>
        <select
          value={selectedAirline}
          onChange={(e) => setSelectedAirline(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7]"
        >
          <option value="all">All airlines</option>
          {airlineOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Departure Time */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Departure time</label>
        <select
          value={departureTimeFilter}
          onChange={(e) => setDepartureTimeFilter(e.target.value as any)}
          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7]"
        >
          <option value="all">Any time</option>
          <option value="morning">Morning (05:00 – 11:59)</option>
          <option value="afternoon">Afternoon (12:00 – 16:59)</option>
          <option value="evening">Evening (17:00 – 20:59)</option>
          <option value="night">Night (21:00 – 04:59)</option>
        </select>
      </div>

      {/* Arrival Time */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Arrival time</label>
        <select
          value={arrivalTimeFilter}
          onChange={(e) => setArrivalTimeFilter(e.target.value as any)}
          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7]"
        >
          <option value="all">Any time</option>
          <option value="morning">Morning (05:00 – 11:59)</option>
          <option value="afternoon">Afternoon (12:00 – 16:59)</option>
          <option value="evening">Evening (17:00 – 20:59)</option>
          <option value="night">Night (21:00 – 04:59)</option>
        </select>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Max fare per passenger</label>
          <span className="text-xs font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">{formatPrice(maxPrice)}</span>
        </div>
        <input
          type="range"
          min="2000"
          max="300000"
          step="1000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0284C7] cursor-pointer"
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Route Summary Header */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-7 shadow-lg mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              {searchQuery.tripType.replace('-', ' ')} • {totalPassengers} Passenger{totalPassengers > 1 ? 's' : ''} •{' '}
              {CABIN_INFO[selectedClassFilter].label}
              {searchQuery.preferredVia ? ` • Via ${searchQuery.preferredVia}` : ''}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1 flex flex-wrap items-center gap-2.5">
              <span>
                {originAirport?.city || searchQuery.origin} ({searchQuery.origin})
              </span>
              <ArrowRight className="w-5 h-5 text-sky-400" />
              <span>
                {destAirport?.city || searchQuery.destination} ({searchQuery.destination})
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/80 mt-1">
              Departure: <span className="font-semibold text-white">{searchQuery.departureDate}</span>
              {searchQuery.tripType === 'round-trip' && searchQuery.returnDate && (
                <>
                  {' '}
                  • Return: <span className="font-semibold text-white">{searchQuery.returnDate}</span>
                </>
              )}
              {isInternationalRoute && ' • International itinerary (valid passport required)'}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-sky-200 block">Matching options</span>
            <span className="text-2xl font-bold tabular-nums">{sortedFlights.length}</span>
          </div>
        </div>

        {/* Provider / Demo Schedule Banner */}
        {providerInfo && (
          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-100">
            <span className="font-medium">
              Data source: <strong className="text-white">{providerInfo.provider}</strong> (
              {providerInfo.mode === 'live' ? 'Live feed' : 'Demo schedule data'})
            </span>
            <span className="text-sky-200/85">{providerInfo.disclaimer}</span>
          </div>
        )}

        {connectingExplanation && (
          <div className="mt-3 p-3 rounded-xl bg-white/10 border border-white/15 text-xs text-sky-50 flex items-start gap-2">
            <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <span>{connectingExplanation}</span>
          </div>
        )}

        {isInternationalRoute && (
          <div className="mt-3 p-3 rounded-xl bg-sky-500/15 border border-sky-400/25 text-xs text-sky-50 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <span>
              International travel requires a valid passport with at least 6 months validity. Confirm entry/visa rules for{' '}
              {destAirport?.country}.
            </span>
          </div>
        )}
      </div>

      {/* Multi-City Legs Preview */}
      {searchQuery.tripType === 'multi-city' && searchQuery.multiCitySegments && searchQuery.multiCitySegments.length > 0 && (
        <div className="sw-card rounded-2xl p-4 mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Multi-city itinerary legs (showing fares for Leg 1)
          </div>
          <div className="flex flex-wrap gap-2">
            {searchQuery.multiCitySegments.map((leg, i) => (
              <div
                key={leg.id}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 tabular-nums"
              >
                Leg {i + 1}: {leg.origin} → {leg.destination} ({leg.departureDate})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calculated Recommendations */}
      {recommendations.length > 0 && (
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#0284C7]" />
            <span>Calculated route picks</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec) => {
              const price = rec.flight.prices[selectedClassFilter] || rec.flight.prices.economy;
              return (
                <div key={rec.label} className="sw-card rounded-2xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-[#0284C7] dark:text-sky-400 uppercase tracking-wider">{rec.label}</span>
                      <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">{rec.flight.flightNumber}</span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                        {formatPrice(price)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {rec.flight.duration} • {rec.flight.stops === 0 ? 'Direct' : `${rec.flight.stops} Stop`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">{rec.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectFlight(rec.flight, selectedClassFilter)}
                    className="w-full py-2 px-3 rounded-xl bg-[#0B1F3A] hover:bg-[#16345C] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-[#0B1F3A] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Select {rec.flight.flightNumber}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Filter Toggle + Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={() => setShowMobileFilters((v) => !v)}
          className="lg:hidden px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-2 cursor-pointer"
        >
          <Filter className="w-4 h-4 text-[#0284C7]" />
          <span>{showMobileFilters ? 'Hide filters' : 'Show filters'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Sort by:</span>
          {[
            { id: 'best' as const, label: 'Best Overall' },
            { id: 'cheapest' as const, label: 'Cheapest' },
            { id: 'fastest' as const, label: 'Fastest' },
            { id: 'earliest' as const, label: 'Earliest' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                sortBy === opt.id
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Filters */}
        <div className={`${showMobileFilters ? 'block' : 'hidden'} lg:block lg:col-span-1`}>
          <div className="sticky top-24">{FilterPanel}</div>
        </div>

        {/* Right Flight Cards */}
        <div className="lg:col-span-3 space-y-4">
          {isLoading ? (
            <div className="sw-card rounded-2xl p-12 text-center">
              <div className="w-7 h-7 border-2 border-[#0284C7] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">Searching available flights...</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Checking schedules, connections, and INR fares.</p>
            </div>
          ) : fetchError ? (
            <div className="sw-card rounded-2xl p-10 text-center border-rose-300 dark:border-rose-800 space-y-3">
              <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">Could not load flights</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">{fetchError}</p>
              <button
                type="button"
                onClick={() => setRetryTick((t) => t + 1)}
                className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
              >
                Retry Search
              </button>
            </div>
          ) : sortedFlights.length === 0 ? (
            <div className="sw-card rounded-2xl p-12 text-center">
              <Plane className="w-10 h-10 text-[#0284C7] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">No flights match your filters</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Try adjusting stops, time of day, airline, or maximum fare.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-5 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            sortedFlights.map((flight) => {
              const originApt = airports.find((a) => a.code === flight.departureAirport) || originAirport;
              const destApt = airports.find((a) => a.code === flight.arrivalAirport) || destAirport;
              const currentPrice = flight.prices[selectedClassFilter] || flight.prices.economy;
              const seatsLeft = flight.availableSeats[selectedClassFilter] ?? flight.availableSeats.economy;

              return (
                <div
                  key={flight.id}
                  className="sw-card rounded-2xl p-5 sm:p-6 hover:border-sky-400 dark:hover:border-sky-500 transition-colors"
                >
                  {/* Top row: Airline + Flight number + Map */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] flex items-center justify-center font-bold text-xs shrink-0">
                        {flight.airlineCode || 'SW'}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm sm:text-base text-[#0B1F3A] dark:text-white">
                            {flight.airlineName}
                          </span>
                          <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                            {flight.flightNumber}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{flight.aircraft}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Terminal {flight.terminal} • Gate {flight.gate} • Status: {flight.status}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRouteMap(flight)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Route Map</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailsFlight(flight)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  {/* Schedule & Price Row */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3">
                      <div className="text-2xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                        {flight.departureTime}
                      </div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {originApt?.city || flight.departureAirport} ({flight.departureAirport})
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {originApt?.name}
                      </div>
                    </div>

                    <div className="md:col-span-4 text-center px-2">
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>{flight.duration}</span>
                        <span>•</span>
                        <span>{flight.distanceKm.toLocaleString('en-IN')} km</span>
                      </div>
                      <div className="relative flex items-center justify-center my-2">
                        <div className="w-full h-px bg-slate-300 dark:bg-slate-700" />
                        <div className="w-2 h-2 rounded-full bg-[#0284C7] absolute left-0" />
                        <Plane className="w-4 h-4 text-[#0284C7] bg-white dark:bg-[#0F172A] px-0.5 absolute rotate-90" />
                        <div className="w-2 h-2 rounded-full bg-[#0B1F3A] dark:bg-sky-300 absolute right-0" />
                      </div>
                      <div className="text-xs font-semibold">
                        {flight.stops === 0 ? (
                          <span className="text-emerald-700 dark:text-emerald-400">Non-stop</span>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-300">
                            {flight.stops} Stop{flight.stops > 1 ? 's' : ''}
                            {flight.stopAirport ? ` via ${flight.stopAirport}` : ''}
                            {flight.layoverDuration ? ` (${flight.layoverDuration})` : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-2 md:text-right">
                      <div className="text-2xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                        {flight.arrivalTime}
                      </div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {destApt?.city || flight.arrivalAirport} ({flight.arrivalAirport})
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {destApt?.name}
                      </div>
                    </div>

                    <div className="md:col-span-3 md:text-right md:border-l border-slate-100 dark:border-slate-800 md:pl-4 pt-3 md:pt-0 border-t md:border-t-0">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {CABIN_INFO[selectedClassFilter].label} • {seatsLeft} seats
                      </div>
                      <div className="text-2xl font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                        {formatPrice(currentPrice)}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectFlight(flight, selectedClassFilter)}
                        className="mt-2 w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Select Flight</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Compact Cabin Fare Switcher */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {(['economy', 'premiumEconomy', 'business', 'firstClass'] as CabinClass[]).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setSelectedClassFilter(cls)}
                        className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                          selectedClassFilter === cls
                            ? 'bg-sky-50 dark:bg-sky-950/60 border-[#0284C7]'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-sky-300'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {CABIN_INFO[cls].label}
                        </div>
                        <div className="text-sm font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                          {formatPrice(flight.prices[cls])}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Flight Details Modal */}
      {detailsFlight && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailsFlight(null)}
        >
          <div
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">
                  {detailsFlight.airlineName} • {detailsFlight.flightNumber}
                </h3>
                <p className="text-xs text-sky-200">
                  {detailsFlight.departureAirport} → {detailsFlight.arrivalAirport} • {detailsFlight.aircraft}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsFlight(null)}
                className="p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {/* Segments */}
              {detailsFlight.segments && detailsFlight.segments.length > 0 ? (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-[#0284C7]" />
                    <span>Flight segments & layovers</span>
                  </h4>
                  <div className="space-y-2.5">
                    {detailsFlight.segments.map((seg, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#0B1F3A] dark:text-white">
                          <span>
                            Leg {seg.segmentNumber}: {seg.flightNumber} ({seg.aircraft})
                          </span>
                          <span className="tabular-nums text-slate-600 dark:text-slate-400">
                            {seg.duration} • {seg.distanceKm} km
                          </span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300 tabular-nums">
                          {seg.originAirport} ({seg.departureTime}) → {seg.destinationAirport} ({seg.arrivalTime})
                        </div>
                        {seg.layoverAfterMinutes && (
                          <div className="text-[#0284C7] dark:text-sky-400 font-medium pt-1">
                            Layover at {seg.destinationAirport}: {Math.floor(seg.layoverAfterMinutes / 60)}h{' '}
                            {seg.layoverAfterMinutes % 60}m
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-[#0B1F3A] dark:text-white">Non-stop service</div>
                  <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                    {detailsFlight.departureAirport} {detailsFlight.departureTime} → {detailsFlight.arrivalAirport}{' '}
                    {detailsFlight.arrivalTime} • {detailsFlight.duration} ({detailsFlight.distanceKm} km)
                  </div>
                </div>
              )}

              {/* Baggage, Meal & Fare Rules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5 mb-1">
                    <Luggage className="w-4 h-4 text-[#0284C7]" />
                    <span>Baggage ({CABIN_INFO[selectedClassFilter].label})</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{CABIN_INFO[selectedClassFilter].baggage}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5 mb-1">
                    <Utensils className="w-4 h-4 text-[#0284C7]" />
                    <span>Cabin & dining</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{CABIN_INFO[selectedClassFilter].meal}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                <div className="font-bold text-[#0B1F3A] dark:text-white">Fare rules & changes</div>
                <p className="text-slate-600 dark:text-slate-300">{CABIN_INFO[selectedClassFilter].changes}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  Taxes & fees (12% GST/airport charges) are calculated on the passenger details and checkout screen.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    {CABIN_INFO[selectedClassFilter].label} fare
                  </span>
                  <span className="text-xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                    {formatPrice(detailsFlight.prices[selectedClassFilter] || detailsFlight.prices.economy)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const f = detailsFlight;
                      setDetailsFlight(null);
                      onOpenRouteMap(f);
                    }}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Route Map
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = detailsFlight;
                      setDetailsFlight(null);
                      onSelectFlight(f, selectedClassFilter);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
                  >
                    Select Flight
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
