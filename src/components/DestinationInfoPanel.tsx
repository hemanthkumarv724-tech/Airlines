import React, { useEffect, useState } from 'react';
import { MapPin, Clock, Languages, Compass, Check, ArrowRight, Globe2 } from 'lucide-react';
import { useLanguage, LanguageCode } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDestinationAsset, getDestinationGradient } from '../utils/destinationImages';

export interface DestinationDetailData {
  airportCode: string;
  icaoCode: string;
  airportName: string;
  city: string;
  state?: string | null;
  country: string;
  countryCode: string;
  timezone: string;
  localTime: string;
  airportType: string;
  scheduledService: boolean;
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

interface DestinationInfoPanelProps {
  airportCode?: string;
  onSearchToDestination?: (code: string) => void;
  onViewRouteMap?: () => void;
}

export const DestinationInfoPanel: React.FC<DestinationInfoPanelProps> = ({
  airportCode,
  onSearchToDestination,
  onViewRouteMap,
}) => {
  const { language, setLanguage, formatPrice } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [detail, setDetail] = useState<DestinationDetailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!airportCode) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/destinations/${encodeURIComponent(airportCode)}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Could not load destination details.');
        return res.json();
      })
      .then((data) => {
        setDetail(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load destination info.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [airportCode]);

  const handleChooseLanguage = (langCode: string, langName: string) => {
    setLanguage(langCode as LanguageCode);
    updateProfile({ preferredLanguage: langCode });
    fetch('/api/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id || 'guest', preferredLanguage: langCode }),
    }).catch(() => {});
    setSavedNotice(`Website language switched to ${langName} and saved to your profile.`);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  if (!airportCode) return null;

  if (loading && !detail) {
    return (
      <div className="sw-card rounded-2xl p-5 animate-pulse space-y-3" aria-busy="true">
        <div className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sw-card rounded-2xl p-5 text-xs text-rose-600 dark:text-rose-300">
        {error}
      </div>
    );
  }

  if (!detail) return null;

  const asset = getDestinationAsset(detail.airportCode);

  return (
    <aside className="sw-card rounded-2xl overflow-hidden shadow-md flex flex-col lg:flex-row">
      {/* Photo Thumbnail */}
      <div className={`relative w-full lg:w-80 shrink-0 min-h-[180px] bg-gradient-to-br ${getDestinationGradient(detail.airportCode)}`}>
        {asset ? (
          <img
            src={asset.src}
            srcSet={asset.srcSet}
            sizes="(max-width: 1024px) 100vw, 320px"
            alt={asset.alt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white/80 p-6">
            <Globe2 className="w-8 h-8 opacity-60 mb-1" />
            <span className="font-mono text-3xl font-bold tracking-widest opacity-60">{detail.airportCode}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
            Selected Destination
          </div>
          <h3 className="text-xl font-bold leading-tight">{detail.city}</h3>
          <p className="text-xs text-sky-100/90 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            <span>
              {detail.state ? `${detail.state}, ` : ''}
              {detail.country}
            </span>
          </p>
        </div>
      </div>

      {/* Details & Suggested Languages */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426]">
                  {detail.airportCode}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  ICAO {detail.icaoCode}
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                  detail.providerAvailable
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  {detail.providerAvailable ? 'Flights Available (Demo)' : 'Directory Listing'}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white mt-1.5">
                {detail.airportName}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {detail.description}
              </p>
            </div>

            <div className="text-right shrink-0 space-y-1">
              {detail.localTime && (
                <div className="text-xs font-semibold text-[#0B1F3A] dark:text-sky-200 flex items-center justify-end gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>{detail.localTime} local</span>
                </div>
              )}
              {detail.startingFareInr && (
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Demo est. from</span>
                  <span className="text-lg font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                    {formatPrice(detail.startingFareInr)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Popular Attractions */}
          {detail.attractions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1 mr-1">
                <Compass className="w-3.5 h-3.5 text-[#0284C7]" />
                Highlights:
              </span>
              {detail.attractions.slice(0, 4).map((place) => (
                <span
                  key={place}
                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px]"
                >
                  {place}
                </span>
              ))}
            </div>
          )}

          {/* Voluntary Language Suggestions */}
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-[#0284C7]" />
                <span>Suggested languages for this destination</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Choose only if you wish to switch
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {detail.suggestedLanguages.map((lang) => {
                const isActive = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleChooseLanguage(lang.code, lang.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426] border-[#0B1F3A] dark:border-sky-500'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 hover:border-[#0284C7]'
                    }`}
                  >
                    {isActive && <Check className="w-3.5 h-3.5" />}
                    <span>{lang.nativeName}</span>
                    {lang.nativeName !== lang.name && (
                      <span className="opacity-70 text-[11px]">({lang.name})</span>
                    )}
                  </button>
                );
              })}
            </div>

            {savedNotice && (
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">{savedNotice}</p>
            )}
          </div>
        </div>

        {/* Footer Actions + Attribution */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            Photo: {detail.landmarkLabel} · {detail.imageLicense}
          </span>
          <div className="flex items-center gap-2">
            {onViewRouteMap && (
              <button
                type="button"
                onClick={onViewRouteMap}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                View Route Map
              </button>
            )}
            {onSearchToDestination && (
              <button
                type="button"
                onClick={() => onSearchToDestination(detail.airportCode)}
                className="px-3.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Search Flights</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
