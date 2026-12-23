import React from 'react';
import { Plane, MapPin, Clock, Route } from 'lucide-react';
import {
  HERO_BANNER_IMAGE,
  HERO_BANNER_SRCSET,
  getDestinationAsset,
  getDestinationGradient,
} from '../utils/destinationImages';
import { useLanguage } from '../context/LanguageContext';
import { CabinClass } from '../types';

export interface RoutePreviewSummary {
  origin: {
    airportCode: string;
    city: string;
    country: string;
    landmarkLabel?: string;
  };
  destination: {
    airportCode: string;
    city: string;
    country: string;
    landmarkLabel?: string;
  };
  distanceKm: number;
  isDirect: boolean;
  stopsLabel: string;
  viaAirports: string[];
  durationLabel: string;
  isScheduledDuration: boolean;
  cabinClass: CabinClass;
  startingFareInr: number | null;
  isDemoFare: boolean;
}

interface HeroSectionProps {
  onExploreDestinations: () => void;
  onViewOffers: () => void;
  totalAirports: number;
  originCode?: string;
  destinationCode?: string;
  routeSummary?: RoutePreviewSummary | null;
  cabinClass?: CabinClass;
}

const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Economy',
  premiumEconomy: 'Premium Economy',
  business: 'Business',
  firstClass: 'First Class',
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreDestinations,
  onViewOffers,
  totalAirports,
  originCode,
  destinationCode,
  routeSummary,
  cabinClass = 'economy',
}) => {
  const { t, formatPrice } = useLanguage();

  const originAsset = getDestinationAsset(originCode);
  const destAsset = getDestinationAsset(destinationCode);
  const hasSplitView = Boolean(originCode && destinationCode && originCode !== destinationCode && (originAsset || destAsset));

  return (
    <section className="relative overflow-hidden bg-[#0B1F3A] text-white min-h-[340px] sm:min-h-[390px] transition-colors">
      {/* Dynamic Background Layer */}
      {hasSplitView ? (
        <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-2" aria-hidden="true">
          {/* Left: Departure city photo */}
          <div className={`relative overflow-hidden bg-gradient-to-br ${getDestinationGradient(originCode)}`}>
            {originAsset && (
              <img
                key={`origin-${originCode}`}
                src={originAsset.src}
                srcSet={originAsset.srcSet}
                sizes="(max-width: 768px) 100vw, 50vw"
                alt={originAsset.alt}
                decoding="async"
                className="w-full h-full object-cover object-center opacity-80 transition-opacity duration-500"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/88 via-[#0B1F3A]/55 to-[#0B1F3A]/75" />
            <div className="hidden md:block absolute top-4 left-5 text-[11px] font-semibold tracking-wider uppercase text-sky-200/90">
              From · {routeSummary?.origin.city || originCode} ({originCode})
            </div>
          </div>

          {/* Right: Destination city photo */}
          <div className={`relative hidden md:block overflow-hidden bg-gradient-to-br ${getDestinationGradient(destinationCode)}`}>
            {destAsset && (
              <img
                key={`dest-${destinationCode}`}
                src={destAsset.src}
                srcSet={destAsset.srcSet}
                sizes="50vw"
                alt={destAsset.alt}
                decoding="async"
                className="w-full h-full object-cover object-center opacity-80 transition-opacity duration-500"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-l from-[#071426]/82 via-[#0B1F3A]/48 to-[#0B1F3A]/78" />
            <div className="absolute top-4 right-5 text-[11px] font-semibold tracking-wider uppercase text-sky-200/90">
              To · {routeSummary?.destination.city || destinationCode} ({destinationCode})
            </div>
          </div>

          {/* Center seam divider & subtle flight indicator */}
          <div className="hidden md:flex absolute inset-y-0 left-1/2 -translate-x-1/2 flex-col items-center justify-center pointer-events-none">
            <div className="w-px h-full bg-white/20" />
            <div className="absolute top-8 bg-[#0B1F3A]/90 border border-sky-400/50 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1.5 text-[11px] font-mono font-bold text-sky-200 shadow-lg">
              <span>{originCode}</span>
              <Plane className="w-3.5 h-3.5 text-sky-400 rotate-90" />
              <span>{destinationCode}</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          <img
            src={destAsset?.src || HERO_BANNER_IMAGE}
            srcSet={destAsset?.srcSet || HERO_BANNER_SRCSET}
            sizes="100vw"
            alt={destAsset?.alt || 'SkyWings Global passenger aircraft wing above sunlit clouds'}
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-70 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/92 via-[#0B1F3A]/72 to-[#0B1F3A]/35" />
        </>
      )}

      {/* Content Overlay */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-14 sm:pb-24">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300 mb-2.5">
              {t('heroTagline')}
            </p>
            <h1 className="font-display font-extrabold text-white tracking-tight leading-[1.08] text-[clamp(2rem,4.2vw,3.35rem)]">
              {routeSummary ? (
                <span>
                  {routeSummary.origin.city}{' '}
                  <span className="text-sky-300 font-mono text-[0.72em] align-middle">
                    {routeSummary.origin.airportCode}
                  </span>{' '}
                  <span className="text-sky-400 mx-1">→</span> {routeSummary.destination.city}{' '}
                  <span className="text-sky-300 font-mono text-[0.72em] align-middle">
                    {routeSummary.destination.airportCode}
                  </span>
                </span>
              ) : (
                t('heroHeadline')
              )}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Compare domestic, regional, and international flights in Indian Rupees (₹) across {totalAirports} airports in the SkyWings Global directory.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreDestinations}
                className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#071426] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore destinations
              </button>
              <button
                type="button"
                onClick={onViewOffers}
                className="px-5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                View festival offers
              </button>
            </div>
          </div>

          {/* Route Telemetry Strip (Real Calculated Distance, Duration, Fare) */}
          {routeSummary && (
            <div className="bg-[#071426]/82 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 min-w-[260px] lg:max-w-md w-full lg:w-auto shadow-xl">
              <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-wider text-sky-300 pb-2.5 border-b border-white/10">
                <span className="flex items-center gap-1.5">
                  <Route className="w-3.5 h-3.5" />
                  <span>{routeSummary.stopsLabel}</span>
                </span>
                <span>{CABIN_LABELS[cabinClass]}</span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 text-xs">
                <div>
                  <span className="text-slate-300/80 block text-[11px]">Distance</span>
                  <span className="font-bold text-white tabular-nums">
                    {routeSummary.distanceKm.toLocaleString('en-IN')} km
                  </span>
                </div>
                <div>
                  <span className="text-slate-300/80 block text-[11px]">Duration</span>
                  <span className="font-bold text-white tabular-nums flex items-center gap-1">
                    <Clock className="w-3 h-3 text-sky-400" />
                    {routeSummary.durationLabel}
                  </span>
                </div>
                <div>
                  <span className="text-slate-300/80 block text-[11px]">
                    {routeSummary.isDemoFare ? 'Demo est.' : 'From'}
                  </span>
                  <span className="font-bold text-sky-300 tabular-nums">
                    {routeSummary.startingFareInr ? formatPrice(routeSummary.startingFareInr) : 'Check'}
                  </span>
                </div>
              </div>

              {(routeSummary.viaAirports.length > 0 || routeSummary.destination.landmarkLabel) && (
                <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-slate-200/90 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                  <span className="truncate">
                    {routeSummary.viaAirports.length > 0
                      ? `Via ${routeSummary.viaAirports.join(', ')} · ${routeSummary.destination.landmarkLabel || routeSummary.destination.city}`
                      : routeSummary.destination.landmarkLabel || routeSummary.destination.city}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
