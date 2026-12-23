import React, { useState } from 'react';
import {
  Plane,
  Users,
  ArrowRightLeft,
  Search,
  AlertCircle,
  Plus,
  Trash2,
  GitBranch,
} from 'lucide-react';
import { CabinClass, MultiCityLeg, SearchQuery, TripType } from '../types';
import { storage } from '../services/storage';
import { useLanguage } from '../context/LanguageContext';
import { AirportCombobox } from './AirportCombobox';

interface FlightSearchBarProps {
  onSearch: (query: SearchQuery) => void;
  initialQuery?: Partial<SearchQuery>;
  onSelectionChange?: (patch: { origin?: string; destination?: string; cabinClass?: CabinClass }) => void;
}

export const FlightSearchBar: React.FC<FlightSearchBarProps> = ({
  onSearch,
  initialQuery,
  onSelectionChange,
}) => {
  const { t } = useLanguage();
  const airports = storage.getAirports();

  const defaultDep = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  const defaultRet = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];

  const [tripType, setTripType] = useState<TripType>(initialQuery?.tripType || 'one-way');
  const [origin, setOrigin] = useState<string>(initialQuery?.origin || 'TIR');
  const [destination, setDestination] = useState<string>(initialQuery?.destination || 'DXB');
  const [viaAirport, setViaAirport] = useState<string>(initialQuery?.preferredVia || '');
  const [departureDate, setDepartureDate] = useState<string>(initialQuery?.departureDate || defaultDep);
  const [returnDate, setReturnDate] = useState<string>(initialQuery?.returnDate || defaultRet);
  const [multiCitySegments, setMultiCitySegments] = useState<MultiCityLeg[]>(
    initialQuery?.multiCitySegments?.length
      ? initialQuery.multiCitySegments
      : [
          { id: 'leg-1', origin: 'TIR', destination: 'HYD', departureDate: defaultDep },
          { id: 'leg-2', origin: 'HYD', destination: 'DXB', departureDate: defaultRet },
        ]
  );
  const [passengers, setPassengers] = useState({
    adults: initialQuery?.passengers?.adults || 1,
    children: initialQuery?.passengers?.children || 0,
    infants: initialQuery?.passengers?.infants || 0,
  });
  const [cabinClass, setCabinClass] = useState<CabinClass>(initialQuery?.cabinClass || 'economy');
  const [isPassengerDropdownOpen, setIsPassengerDropdownOpen] = useState(false);
  const [directOnly, setDirectOnly] = useState(Boolean(initialQuery?.directFlightsOnly));
  const [validationError, setValidationError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialQuery?.origin && initialQuery.origin !== origin) setOrigin(initialQuery.origin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery?.origin]);

  React.useEffect(() => {
    if (initialQuery?.destination && initialQuery.destination !== destination) setDestination(initialQuery.destination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery?.destination]);

  React.useEffect(() => {
    if (initialQuery?.cabinClass && initialQuery.cabinClass !== cabinClass) setCabinClass(initialQuery.cabinClass);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery?.cabinClass]);

  const swapAirports = () => {
    const nextOrigin = destination;
    const nextDest = origin;
    setOrigin(nextOrigin);
    setDestination(nextDest);
    onSelectionChange?.({ origin: nextOrigin, destination: nextDest });
    setValidationError(null);
  };

  const addMultiCityLeg = () => {
    if (multiCitySegments.length >= 4) return;
    const prev = multiCitySegments[multiCitySegments.length - 1];
    const nextDate = new Date(new Date(prev.departureDate).getTime() + 86400000 * 2).toISOString().split('T')[0];
    setMultiCitySegments([
      ...multiCitySegments,
      {
        id: `leg-${Date.now()}`,
        origin: prev.destination,
        destination: prev.destination === 'DEL' ? 'BOM' : 'DEL',
        departureDate: nextDate,
      },
    ]);
  };

  const updateLeg = (id: string, patch: Partial<MultiCityLeg>) => {
    setMultiCitySegments((legs) => legs.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const removeLeg = (id: string) => {
    if (multiCitySegments.length <= 2) return;
    setMultiCitySegments((legs) => legs.filter((l) => l.id !== id));
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (tripType === 'multi-city') {
      const invalid = multiCitySegments.find((l) => l.origin === l.destination);
      if (invalid) {
        setValidationError('Each multi-city leg must have different departure and destination airports.');
        return;
      }
      setValidationError(null);
      onSearch({
        tripType,
        origin: multiCitySegments[0].origin,
        destination: multiCitySegments[0].destination,
        departureDate: multiCitySegments[0].departureDate,
        multiCitySegments,
        passengers,
        cabinClass,
        directFlightsOnly: directOnly,
      });
      return;
    }

    if (origin === destination) {
      setValidationError('Departure and destination airports must be different.');
      return;
    }
    if (viaAirport && (viaAirport === origin || viaAirport === destination)) {
      setValidationError('Via airport must be different from departure and destination.');
      return;
    }

    setValidationError(null);
    onSearch({
      tripType,
      origin,
      destination,
      departureDate,
      returnDate: tripType === 'round-trip' ? returnDate : undefined,
      preferredVia: viaAirport || undefined,
      passengers,
      cabinClass,
      directFlightsOnly: directOnly,
    });
  };

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;
  const classLabels: Record<CabinClass, string> = {
    economy: t('economy'),
    premiumEconomy: t('premiumEconomy'),
    business: t('business'),
    firstClass: t('firstClass'),
  };

  return (
    <div className="relative -mt-10 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        {/* Top Row: Trip Type, Cabin Class, Direct Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0B172A]">
            {(['one-way', 'round-trip', 'multi-city'] as TripType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setTripType(type);
                  setValidationError(null);
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tripType === type
                    ? 'bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {type === 'one-way' ? t('oneWay') : type === 'round-trip' ? t('roundTrip') : t('multiCity')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={directOnly}
                onChange={(e) => {
                  setDirectOnly(e.target.checked);
                  if (e.target.checked) setViaAirport('');
                }}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 w-4 h-4"
              />
              <span>Direct flights only</span>
            </label>

            <select
              value={cabinClass}
              onChange={(e) => {
                const nextCls = e.target.value as CabinClass;
                setCabinClass(nextCls);
                onSelectionChange?.({ cabinClass: nextCls });
              }}
              aria-label="Cabin class"
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              {(['economy', 'premiumEconomy', 'business', 'firstClass'] as CabinClass[]).map((cls) => (
                <option key={cls} value={cls}>
                  {classLabels[cls]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {validationError && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Search Fields */}
        <form onSubmit={handleSearchSubmit} className="mt-4 space-y-4">
          {tripType === 'multi-city' ? (
            <div className="space-y-3">
              {multiCitySegments.map((leg, idx) => (
                <div key={leg.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3 rounded-xl bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-800">
                  <div className="md:col-span-4">
                    <AirportCombobox
                      label={`Leg ${idx + 1} · ${t('from')}`}
                      value={leg.origin}
                      onChange={(code) => updateLeg(leg.id, { origin: code })}
                      airports={airports}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <AirportCombobox
                      label={`Leg ${idx + 1} · ${t('to')}`}
                      value={leg.destination}
                      onChange={(code) => updateLeg(leg.id, { destination: code })}
                      airports={airports}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                      {t('departure')}
                    </label>
                    <input
                      type="date"
                      value={leg.departureDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => updateLeg(leg.id, { departureDate: e.target.value })}
                      className="w-full px-3 py-3 rounded-xl bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={multiCitySegments.length <= 2}
                      onClick={() => removeLeg(leg.id)}
                      className="p-2.5 rounded-lg text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      title="Remove leg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={multiCitySegments.length >= 4}
                  onClick={addMultiCityLeg}
                  className="px-3.5 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:border-sky-500 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add another flight</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <AirportCombobox
                  label={t('from')}
                  value={origin}
                  onChange={(code) => {
                    setOrigin(code);
                    onSelectionChange?.({ origin: code });
                    setValidationError(null);
                  }}
                  airports={airports}
                  icon={<Plane className="w-4 h-4" />}
                />
              </div>

              <div className="md:col-span-1 flex justify-center md:pb-2">
                <button
                  type="button"
                  onClick={swapAirports}
                  className="p-2.5 rounded-full bg-slate-100 dark:bg-[#0B172A] hover:bg-sky-50 dark:hover:bg-sky-500/20 border border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-400 transition-colors cursor-pointer"
                  title="Swap airports"
                  aria-label="Swap departure and destination airports"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="md:col-span-3">
                <AirportCombobox
                  label={t('to')}
                  value={destination}
                  onChange={(code) => {
                    setDestination(code);
                    onSelectionChange?.({ destination: code });
                    setValidationError(null);
                  }}
                  airports={airports}
                  icon={<Plane className="w-4 h-4 rotate-45" />}
                />
              </div>

              <div className="md:col-span-3">
                <AirportCombobox
                  label={t('viaAirport')}
                  value={viaAirport}
                  onChange={(code) => {
                    setViaAirport(code);
                    if (code) setDirectOnly(false);
                    setValidationError(null);
                  }}
                  airports={airports}
                  allowEmpty
                  emptyLabel="Any Hub"
                  icon={<GitBranch className="w-4 h-4" />}
                />
              </div>

              <div className="md:col-span-2 relative">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Passengers
                </label>
                <button
                  type="button"
                  onClick={() => setIsPassengerDropdownOpen(!isPassengerDropdownOpen)}
                  className="w-full px-3 py-3.5 rounded-xl bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="truncate tabular-nums">
                    {totalPassengers} Pax
                  </span>
                </button>

                {isPassengerDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-68 bg-white dark:bg-[#0F1D32] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 space-y-3">
                    {[
                      { key: 'adults', title: 'Adults', sub: '12+ years', min: 1, max: 9 },
                      { key: 'children', title: 'Children', sub: '2–11 years', min: 0, max: 6 },
                      { key: 'infants', title: 'Infants', sub: 'Under 2 years', min: 0, max: 4 },
                    ].map((row) => {
                      const val = passengers[row.key as keyof typeof passengers];
                      return (
                        <div key={row.key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{row.title}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.sub}</p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPassengers((p) => ({
                                  ...p,
                                  [row.key]: Math.max(row.min, val - 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-4 text-center text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                              {val}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPassengers((p) => ({
                                  ...p,
                                  [row.key]: Math.min(row.max, val + 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setIsPassengerDropdownOpen(false)}
                      className="w-full py-2 rounded-lg bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426] text-xs font-semibold cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dates & Submit Row */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            {tripType !== 'multi-city' && (
              <>
                <div className={tripType === 'round-trip' ? 'sm:col-span-4' : 'sm:col-span-5'}>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t('departure')}
                  </label>
                  <input
                    type="date"
                    value={departureDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-sky-500"
                  />
                </div>

                {tripType === 'round-trip' && (
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                      {t('returnDate')}
                    </label>
                    <input
                      type="date"
                      value={returnDate}
                      min={departureDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}
              </>
            )}

            <div className={tripType === 'multi-city' ? 'sm:col-span-12 flex justify-end' : tripType === 'round-trip' ? 'sm:col-span-4' : 'sm:col-span-7 flex justify-end'}>
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>{t('searchFlights')}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Quick Regional & International Corridors */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Popular routes:</span>
          {[
            { from: 'TIR', to: 'DXB', label: 'Tirupati to Dubai' },
            { from: 'HYD', to: 'LHR', label: 'Hyderabad to London' },
            { from: 'TIR', to: 'HYD', label: 'Tirupati to Hyderabad' },
            { from: 'CDP', to: 'SIN', label: 'Kadapa to Singapore' },
            { from: 'DEL', to: 'BOM', label: 'Delhi to Mumbai' },
          ].map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => {
                setTripType('one-way');
                setOrigin(route.from);
                setDestination(route.to);
                setViaAirport('');
                onSelectionChange?.({ origin: route.from, destination: route.to });
                setValidationError(null);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#0B172A] hover:bg-sky-50 dark:hover:bg-sky-500/15 text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
            >
              {route.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
