import React, { useState, useRef, useEffect } from 'react';
import { Search, Plane, Check, X } from 'lucide-react';
import { Airport } from '../types';

interface AirportComboboxProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
  airports: Airport[];
  icon?: React.ReactNode;
  placeholder?: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
}

const CITY_ALIASES: Record<string, string[]> = {
  TIR: ['tirupathi', 'thirupathi', 'thirupati', 'tirumala', 'renigunta'],
  BLR: ['bangalore', 'bengalooru'],
  MAA: ['madras'],
  BOM: ['bombay'],
  CCU: ['calcutta'],
  COK: ['cochin'],
  VTZ: ['vizag', 'vishakapatnam'],
  VGA: ['bezawada', 'gannavaram'],
  CDP: ['cuddapah'],
  KJB: ['orvakal'],
  RJA: ['rajamahendravaram'],
  DXB: ['dubei', 'uae'],
  LHR: ['heathrow', 'uk'],
  JFK: ['nyc', 'newyork', 'usa'],
};

export const AirportCombobox: React.FC<AirportComboboxProps> = ({
  label,
  value,
  onChange,
  airports,
  icon,
  placeholder = 'City, airport, IATA, ICAO, or state...',
  allowEmpty = false,
  emptyLabel = 'Any Hub',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'regional' | 'metro' | 'intl'>('all');
  const [apiResults, setApiResults] = useState<Airport[] | null>(null);
  const [totalDbCount, setTotalDbCount] = useState<number>(airports.length);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedAirport = value ? airports.find((a) => a.code === value) : undefined;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      searchInputRef.current?.focus();
    }
  }, [isOpen]);

  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const q = searchQuery.trim();
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setFetchError(null);
      fetch(`/api/airports?q=${encodeURIComponent(q)}&limit=20`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Airport search failed');
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data?.airports)) {
            setApiResults(data.airports);
            if (typeof data.totalCount === 'number') setTotalDbCount(data.totalCount);
          }
          setIsLoading(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setFetchError('Using cached directory');
          setApiResults(null);
          setIsLoading(false);
        });
    }, q ? 220 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, searchQuery, retryTick]);

  const filteredAirports = (() => {
    const q = searchQuery.toLowerCase().trim();
    const source = q && apiResults ? apiResults : airports;

    if (q) {
      if (apiResults) return apiResults;
      return source.filter((a) => {
        const aliases = CITY_ALIASES[a.code] || [];
        return [a.code, a.icaoCode, a.city, a.name, a.country, a.state || '', ...aliases]
          .some((f) => f.toLowerCase().includes(q));
      });
    }

    if (activeCategory === 'regional') return airports.filter((a) => a.airportType === 'regional' || a.state === 'Andhra Pradesh');
    if (activeCategory === 'metro') return airports.filter((a) => a.countryCode === 'IN' && a.airportType !== 'regional');
    if (activeCategory === 'intl') return airports.filter((a) => a.countryCode !== 'IN');
    return airports;
  })();

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
        {label}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B172A] hover:bg-slate-100 dark:hover:bg-[#132540] border border-slate-200 dark:border-slate-700 hover:border-sky-500 transition-colors flex items-center gap-2.5 cursor-pointer"
      >
        <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
          {icon || <Plane className="w-4 h-4" />}
        </div>
        <div className="min-w-0 flex-1">
          {selectedAirport ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 dark:text-white text-sm truncate">
                  {selectedAirport.city}
                </span>
                <span className="font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300">
                  {selectedAirport.code}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {selectedAirport.icaoCode} · {selectedAirport.name}
              </p>
            </>
          ) : (
            <div>
              <div className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{emptyLabel}</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Optional connecting hub</p>
            </div>
          )}
        </div>
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 z-50 w-full min-w-[300px] sm:min-w-[360px] bg-white dark:bg-[#0F1D32] rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-3 max-h-96 flex flex-col">
          <div className="relative mb-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-[#0B172A] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 rounded-lg text-sm focus:outline-none focus:border-sky-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2 px-1">
            <span>
              {isLoading ? 'Searching airports...' : `Connected database: ${totalDbCount} airports`}
            </span>
            {fetchError ? (
              <button
                type="button"
                onClick={() => setRetryTick((t) => t + 1)}
                className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Retry
              </button>
            ) : (
              <span>{filteredAirports.length} shown</span>
            )}
          </div>

          {!searchQuery && (
            <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1 text-[11px]">
              {[
                { id: 'all', label: 'All' },
                { id: 'regional', label: 'Regional (AP)' },
                { id: 'metro', label: 'India Metros' },
                { id: 'intl', label: 'International' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id as any)}
                  className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426]'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-y-auto space-y-0.5 flex-1 max-h-60 pr-1">
            {allowEmpty && !searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <span>{emptyLabel} (No hub filter)</span>
                {!value && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
              </button>
            )}

            {filteredAirports.length > 0 ? (
              filteredAirports.map((apt) => {
                const isSelected = apt.code === value;
                return (
                  <button
                    key={apt.code}
                    type="button"
                    onClick={() => {
                      onChange(apt.code);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-500/15'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono font-bold text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-sky-300 shrink-0">
                        {apt.code}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {apt.city}, <span className="font-normal text-slate-500 dark:text-slate-400">{apt.country}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          ICAO {apt.icaoCode} · {apt.name}
                        </p>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No airports match "{searchQuery}". Try city, IATA, ICAO, or state.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
