import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  Plane,
  Search,
  MapPin,
  Building,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { AirportType } from '../types';
import { MapSkeleton } from './LoadingSkeleton';

const GlobalAirportMap = lazy(() =>
  import('./GlobalAirportMap').then((m) => ({ default: m.GlobalAirportMap }))
);

interface AirportApiItem {
  code: string;
  icaoCode: string;
  name: string;
  city: string;
  state?: string;
  country: string;
  terminal: string;
  timezone: string;
  airportType: AirportType;
  scheduledService: boolean;
  providerAvailable: boolean;
  dataSource: string;
}

interface AirportStats {
  totalAirports: number;
  scheduledServiceCount: number;
  internationalCount: number;
  regionalCount: number;
  andhraPradeshCount: number;
  countriesCount: number;
  providerAvailableCount: number;
}

interface AirportsExplorerProps {
  onSelectOrigin?: (airportCode: string) => void;
  onSelectDestination?: (airportCode: string) => void;
  onViewRoute?: (airportCode: string) => void;
}

const PAGE_SIZE = 12;

export const AirportsExplorer: React.FC<AirportsExplorerProps> = ({
  onSelectOrigin,
  onSelectDestination,
  onViewRoute,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<AirportType | 'all' | 'andhra'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [providerOnly, setProviderOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [stats, setStats] = useState<AirportStats | null>(null);
  const [airports, setAirports] = useState<AirportApiItem[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isCached, setIsCached] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/airports/stats', { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {});
    return () => controller.abort();
  }, [retryTick]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        q: searchTerm.trim(),
        type: selectedType,
        country: selectedCountry,
        providerOnly: String(providerOnly),
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      fetch(`/api/airports?${params.toString()}`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Could not load airport directory.');
          return res.json();
        })
        .then((data) => {
          setAirports(Array.isArray(data?.airports) ? data.airports : []);
          setTotalFiltered(typeof data?.totalFiltered === 'number' ? data.totalFiltered : 0);
          setTotalPages(typeof data?.totalPages === 'number' ? data.totalPages : 1);
          setIsCached(Boolean(data?.cached));
          if (Array.isArray(data?.countries)) setCountries(data.countries);
          setLoading(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setError(err.message || 'Failed to fetch airports.');
          setLoading(false);
        });
    }, searchTerm.trim() ? 220 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, selectedType, selectedCountry, providerOnly, page, retryTick]);

  return (
    <div className="space-y-6">
      {/* Header + Database-Calculated Statistics */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>Global Airports Directory · OurAirports Reference</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">Worldwide Airports &amp; Regional Hubs</h2>
            <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
              Every statistic below is calculated live from the backend database. Directory listings are clearly separated from airports with flights available in the booking provider.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMap((s) => !s)}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            {showMap ? 'Hide World Map' : 'Show World Map'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Records', value: stats?.totalAirports ?? '—' },
            { label: 'Scheduled Service', value: stats?.scheduledServiceCount ?? '—' },
            { label: 'International', value: stats?.internationalCount ?? '—' },
            { label: 'Regional', value: stats?.regionalCount ?? '—' },
            { label: 'Countries', value: stats?.countriesCount ?? '—' },
            { label: 'Provider Available', value: stats?.providerAvailableCount ?? '—' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/10 border border-white/15 rounded-xl p-3">
              <div className="text-[10px] uppercase tracking-wider text-sky-200">{stat.label}</div>
              <div className="text-xl font-bold tabular-nums mt-0.5">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Clustered World Map (Lazy Loaded) */}
      {showMap && (
        <Suspense fallback={<MapSkeleton />}>
          <GlobalAirportMap
            countryFilter={selectedCountry}
            typeFilter={selectedType}
            onSelectOrigin={onSelectOrigin}
            onSelectDestination={onSelectDestination}
          />
        </Suspense>
      )}

      {/* Filters */}
      <div className="sw-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search airport name, city, country, state, IATA, or ICAO..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all' as const, label: 'All' },
              { id: 'andhra' as const, label: `Andhra Pradesh (${stats?.andhraPradeshCount ?? 0})` },
              { id: 'international' as const, label: 'International' },
              { id: 'regional' as const, label: 'Regional' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setSelectedType(btn.id);
                  setPage(1);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  selectedType === btn.id
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">Country:</span>
            {['all', ...countries].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSelectedCountry(c);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                  selectedCountry === c
                    ? 'bg-[#0B1F3A] text-white dark:bg-sky-500 dark:text-[#0B1F3A] font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {c === 'all' ? 'All' : c}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={providerOnly}
              onChange={(e) => {
                setProviderOnly(e.target.checked);
                setPage(1);
              }}
              className="rounded border-slate-300 text-sky-600 w-4 h-4"
            />
            <span>Booking provider available only</span>
          </label>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>
            Showing page {page} of {totalPages} ({totalFiltered} matching record{totalFiltered === 1 ? '' : 's'})
          </span>
          <span>{isCached ? 'Served from server cache' : 'Fresh database query'}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setRetryTick((t) => t + 1)}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Paginated Grid */}
      {loading && airports.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {airports.map((airport) => (
            <div key={airport.code} className="sw-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] font-mono font-bold text-base">
                      {airport.code}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#0B1F3A] dark:text-white text-sm leading-tight">{airport.city}</h3>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>
                          {airport.state ? `${airport.state}, ` : ''}
                          {airport.country}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{airport.icaoCode}</span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300">{airport.name}</p>

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {airport.providerAvailable ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      Bookable (Demo)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold">
                      Directory Listing
                    </span>
                  )}
                  <span className="capitalize text-slate-500 dark:text-slate-400">{airport.airportType}</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Building className="w-3 h-3 text-[#0284C7]" />
                    {airport.terminal}
                  </span>
                  <span>{airport.timezone}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                {onSelectOrigin && (
                  <button
                    type="button"
                    onClick={() => onSelectOrigin(airport.code)}
                    className="flex-1 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer"
                  >
                    Fly From
                  </button>
                )}
                {onSelectDestination && (
                  <button
                    type="button"
                    onClick={() => onSelectDestination(airport.code)}
                    className="flex-1 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Fly To
                  </button>
                )}
                {onViewRoute && (
                  <button
                    type="button"
                    onClick={() => onViewRoute(airport.code)}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    title="View route corridor"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <span className="text-xs font-semibold text-[#0B1F3A] dark:text-white tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {!loading && airports.length === 0 && (
        <div className="sw-card rounded-2xl p-10 text-center">
          <Plane className="w-10 h-10 text-[#0284C7] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">No matching airports</h3>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedType('all');
              setSelectedCountry('all');
              setProviderOnly(false);
              setPage(1);
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
