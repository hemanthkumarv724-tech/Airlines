import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, MapPin, Clock, Languages, Compass, X, AlertCircle, Globe2 } from 'lucide-react';
import { useLanguage, LanguageCode } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDestinationAsset, getDestinationGradient } from '../utils/destinationImages';
import { CardGridSkeleton } from './LoadingSkeleton';

interface DestinationCardRecord {
  airportCode: string;
  icaoCode: string;
  airportName: string;
  city: string;
  state?: string | null;
  country: string;
  timezone: string;
  localTime: string;
  airportType: string;
  providerAvailable: boolean;
  landmarkLabel: string;
  description: string;
  attractions: string[];
  suggestedLanguages: { code: string; name: string; nativeName: string }[];
  weatherSummary?: string | null;
  startingFareInr?: number | null;
  availableFlightsCount: number;
  imageAttribution: string;
  imageLicense: string;
}

interface DestinationsExplorerProps {
  onSelectDestination: (destCode: string, cityCodes?: string[], cityName?: string) => void;
  onSearchDestination?: (destCode: string) => void;
  selectedDestinationCode?: string;
  selectedCityCodes?: string[];
  originCode?: string;
  limit?: number;
  onViewAll?: () => void;
}

export const DestinationsExplorer: React.FC<DestinationsExplorerProps> = ({
  onSelectDestination,
  onSearchDestination,
  selectedDestinationCode,
  originCode,
  limit,
  onViewAll,
}) => {
  const { formatPrice, language, setLanguage } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [destinations, setDestinations] = useState<DestinationCardRecord[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [activeModalDest, setActiveModalDest] = useState<DestinationCardRecord | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const q = searchFilter.trim();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      const url = `/api/destinations?q=${encodeURIComponent(q)}${limit && !q ? `&limit=${limit}` : ''}`;
      fetch(url, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Unable to load destinations.');
          return res.json();
        })
        .then((data) => {
          setDestinations(Array.isArray(data?.destinations) ? data.destinations : []);
          if (typeof data?.totalCount === 'number') setTotalCount(data.totalCount);
          setLoading(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setError(err.message || 'Could not load destinations.');
          setLoading(false);
        });
    }, q ? 220 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchFilter, limit, retryTick]);

  const handleApplyLanguage = (langCode: string) => {
    setLanguage(langCode as LanguageCode);
    updateProfile({ preferredLanguage: langCode });
    fetch('/api/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id || 'guest', preferredLanguage: langCode }),
    }).catch(() => {});
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
            Smart Destinations
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white tracking-tight mt-0.5">
            {limit ? 'Select a destination to preview background & route' : 'Explore global & regional destinations'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Choosing a destination highlights the card, updates the <strong>To</strong> field
            {originCode ? ` (keeping ${originCode})` : ''}, switches the hero photograph, and displays suggested local languages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!limit && (
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search city, country, language, or IATA..."
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-xs text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7] w-64"
            />
          )}
          {limit && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-[#0284C7] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>View all {totalCount || destinations.length} destinations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3">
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

      {loading && destinations.length === 0 ? (
        <CardGridSkeleton count={limit || 6} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((dest) => {
            const isSelected = selectedDestinationCode === dest.airportCode;
            const asset = getDestinationAsset(dest.airportCode);

            return (
              <article
                key={dest.airportCode}
                className={`rounded-2xl overflow-hidden flex flex-col transition-all duration-200 bg-white dark:bg-[#0F172A] ${
                  isSelected
                    ? 'border-2 border-[#0B1F3A] dark:border-sky-400 ring-2 ring-[#0B1F3A]/15 dark:ring-sky-400/25 shadow-lg'
                    : 'border border-slate-200 dark:border-slate-800 hover:border-[#0284C7] dark:hover:border-sky-500 shadow-sm'
                }`}
              >
                {/* Responsive WebP Photo */}
                <button
                  type="button"
                  onClick={() => onSelectDestination(dest.airportCode, [dest.airportCode], dest.city)}
                  className={`relative h-44 w-full text-left overflow-hidden bg-gradient-to-br ${getDestinationGradient(dest.airportCode)} cursor-pointer group`}
                >
                  {asset ? (
                    <img
                      src={asset.src}
                      srcSet={asset.srcSet}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      alt={asset.alt}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover transition-transform duration-300 ${
                        isSelected ? 'scale-[1.03]' : 'group-hover:scale-105'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white/80">
                      <Globe2 className="w-7 h-7 opacity-40 mb-1" />
                      <span className="font-mono text-3xl font-bold tracking-widest opacity-45">
                        {dest.airportCode}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/20 to-transparent" />

                  {isSelected && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B1F3A] dark:bg-sky-400 text-white dark:text-[#0B1F3A] text-xs font-bold shadow">
                      <Check className="w-3.5 h-3.5" />
                      Selected
                    </span>
                  )}

                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-xl font-bold leading-tight">{dest.city}</h3>
                      <span className="text-xs text-sky-200 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>
                          {dest.country} · <strong className="font-mono">{dest.airportCode}</strong>
                        </span>
                      </span>
                    </div>
                    {dest.localTime && (
                      <span className="text-[11px] font-medium tabular-nums text-sky-100 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dest.localTime}
                      </span>
                    )}
                  </div>
                </button>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5 text-xs">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {dest.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                      <Languages className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span className="truncate">
                        {dest.suggestedLanguages.map((l) => l.name).join(', ')}
                      </span>
                    </div>

                    {dest.attractions.length > 0 && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {dest.attractions.slice(0, 3).join(' · ')}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        {dest.providerAvailable
                          ? `${dest.availableFlightsCount || 1}+ route option(s) (Demo)`
                          : 'Directory listing'}
                      </span>
                      {dest.startingFareInr && (
                        <span className="text-base font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                          {formatPrice(dest.startingFareInr)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveModalDest(dest)}
                      className="flex-1 py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Explore
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDestination(dest.airportCode, [dest.airportCode], dest.city);
                        onSearchDestination?.(dest.airportCode);
                      }}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#0B1F3A] dark:bg-sky-400 text-white dark:text-[#0B1F3A]'
                          : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                      }`}
                    >
                      <span>Search Flights</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && destinations.length === 0 && (
        <div className="sw-card rounded-2xl p-10 text-center space-y-2">
          <p className="font-bold text-sm text-[#0B1F3A] dark:text-white">No matching destinations</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Try a city name, country, language, or airport code.</p>
          <button
            type="button"
            onClick={() => setSearchFilter('')}
            className="mt-2 px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
          >
            Reset search
          </button>
        </div>
      )}

      {/* Explore Destination Detail Modal */}
      {activeModalDest && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className={`relative h-52 bg-gradient-to-br ${getDestinationGradient(activeModalDest.airportCode)} shrink-0`}>
              {(() => {
                const a = getDestinationAsset(activeModalDest.airportCode);
                return a ? (
                  <img
                    src={a.src}
                    srcSet={a.srcSet}
                    sizes="(max-width: 768px) 100vw, 672px"
                    alt={a.alt}
                    className="w-full h-full object-cover"
                  />
                ) : null;
              })()}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/25 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveModalDest(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <div className="text-xs font-mono text-sky-200">
                  {activeModalDest.airportCode} · ICAO {activeModalDest.icaoCode}
                </div>
                <h3 className="text-2xl font-bold">{activeModalDest.city}, {activeModalDest.country}</h3>
                <p className="text-xs text-sky-100/90 mt-0.5">{activeModalDest.airportName}</p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeModalDest.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Local Time</span>
                  <span className="font-bold text-[#0B1F3A] dark:text-white tabular-nums">{activeModalDest.localTime || '—'}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Weather (Est.)</span>
                  <span className="font-bold text-[#0B1F3A] dark:text-white">{activeModalDest.weatherSummary || 'Varies by season'}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Starting Fare (Demo)</span>
                  <span className="font-bold text-[#0284C7] dark:text-sky-300 tabular-nums">
                    {activeModalDest.startingFareInr ? formatPrice(activeModalDest.startingFareInr) : 'Check'}
                  </span>
                </div>
              </div>

              {activeModalDest.attractions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-[#0284C7]" />
                    Popular Attractions
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeModalDest.attractions.map((place) => (
                      <span
                        key={place}
                        className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium"
                      >
                        {place}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                  <Languages className="w-4 h-4 text-[#0284C7]" />
                  Suggested languages for this destination
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeModalDest.suggestedLanguages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleApplyLanguage(lang.code)}
                      className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                        language === lang.code
                          ? 'bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426] border-[#0B1F3A]'
                          : 'border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 hover:border-[#0284C7]'
                      }`}
                    >
                      {lang.nativeName} ({lang.name})
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                Image attribution: {activeModalDest.imageAttribution} · License: {activeModalDest.imageLicense}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveModalDest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const code = activeModalDest.airportCode;
                    const city = activeModalDest.city;
                    setActiveModalDest(null);
                    onSelectDestination(code, [code], city);
                    onSearchDestination?.(code);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Search Flights to {activeModalDest.city}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
