import React, { useState, useMemo, useEffect } from 'react';
import { Plane, ZoomIn, ZoomOut, RotateCcw, Maximize2, Info, MapPin, Clock, Navigation } from 'lucide-react';
import { Airport, Flight } from '../types';
import { storage } from '../services/storage';

interface InteractiveRouteMapProps {
  originAirportCode: string;
  destAirportCode: string;
  flight?: Flight;
  isLiveTracking?: boolean;
  compact?: boolean;
}

interface ArcData {
  d: string;
  midX: number;
  midY: number;
  angleDeg: number;
  from: Airport;
  to: Airport;
}

function calcHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const FULL_W = 800;
const FULL_H = 440;

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  originAirportCode,
  destAirportCode,
  flight,
  isLiveTracking = false,
  compact = false,
}) => {
  const airports = storage.getAirports();
  const origin = airports.find((a) => a.code === originAirportCode);
  const dest = airports.find((a) => a.code === destAirportCode);

  const mapLngToX = (lng: number) => ((lng + 180) / 360) * FULL_W;
  const mapLatToY = (lat: number) => ((90 - lat) / 180) * FULL_H;

  // Build ordered airport stops along the route (supports direct, 1-stop, and multi-stop)
  const routeStops = useMemo<Airport[]>(() => {
    if (!origin || !dest) return [];
    const orderedCodes: string[] = [];
    if (flight?.segments && flight.segments.length > 0) {
      orderedCodes.push(flight.segments[0].originAirport);
      flight.segments.forEach((seg) => orderedCodes.push(seg.destinationAirport));
    } else {
      orderedCodes.push(origin.code);
      if (flight?.viaAirports && flight.viaAirports.length > 0) {
        flight.viaAirports.forEach((v) => orderedCodes.push(v));
      } else if (flight?.stopAirport) {
        orderedCodes.push(flight.stopAirport);
      }
      orderedCodes.push(dest.code);
    }

    const deduped = orderedCodes.filter((code, idx) => idx === 0 || code !== orderedCodes[idx - 1]);
    return deduped
      .map((code) => airports.find((a) => a.code === code))
      .filter((a): a is Airport => Boolean(a));
  }, [airports, origin, dest, flight]);

  // Build curved SVG arcs + tangent plane rotation angles
  const arcs = useMemo<ArcData[]>(() => {
    const list: ArcData[] = [];
    for (let i = 0; i < routeStops.length - 1; i++) {
      const from = routeStops[i];
      const to = routeStops[i + 1];
      const ax = mapLngToX(from.lng);
      const ay = mapLatToY(from.lat);
      const bx = mapLngToX(to.lng);
      const by = mapLatToY(to.lat);
      const dist = Math.hypot(bx - ax, by - ay);
      const cx = (ax + bx) / 2;
      const cy = Math.min(ay, by) - dist * 0.2 - 16;

      // Exact quadratic Bézier midpoint (t = 0.5) & tangent pointing toward destination
      const midX = 0.25 * ax + 0.5 * cx + 0.25 * bx;
      const midY = 0.25 * ay + 0.5 * cy + 0.25 * by;
      const dx = bx - ax;
      const dy = by - ay;
      // Lucide Plane SVG faces top-right (~45deg) by default, so subtract 45 deg
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

      list.push({
        d: `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`,
        midX,
        midY,
        angleDeg,
        from,
        to,
      });
    }
    return list;
  }, [routeStops]);

  const computeFitViewBox = () => {
    if (routeStops.length === 0) return { x: 0, y: 0, w: FULL_W, h: FULL_H };
    const xs = routeStops.map((s) => mapLngToX(s.lng));
    const ys = routeStops.map((s) => mapLatToY(s.lat));
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const rawW = Math.max(90, maxX - minX);
    const rawH = Math.max(70, maxY - minY);
    const padX = Math.max(48, rawW * 0.45);
    const padY = Math.max(44, rawH * 0.55);

    const w = Math.min(FULL_W, rawW + padX * 2);
    const h = Math.min(FULL_H, rawH + padY * 2);

    // Keep aspect ratio roughly matching FULL_W / FULL_H
    const targetRatio = FULL_W / FULL_H;
    let finalW = w;
    let finalH = h;
    if (finalW / finalH < targetRatio) {
      finalW = Math.min(FULL_W, finalH * targetRatio);
    } else {
      finalH = Math.min(FULL_H, finalW / targetRatio);
    }

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2 - 12;
    const x = Math.max(0, Math.min(FULL_W - finalW, centerX - finalW / 2));
    const y = Math.max(0, Math.min(FULL_H - finalH, centerY - finalH / 2));

    return { x: Math.round(x), y: Math.round(y), w: Math.round(finalW), h: Math.round(finalH) };
  };

  const [viewBox, setViewBox] = useState<{ x: number; y: number; w: number; h: number }>(() => ({
    x: 0,
    y: 0,
    w: FULL_W,
    h: FULL_H,
  }));

  // Auto-fit route smoothly whenever origin, destination, or flight changes
  useEffect(() => {
    setViewBox(computeFitViewBox());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originAirportCode, destAirportCode, flight?.id]);

  const zoomBy = (factor: number) => {
    setViewBox((vb) => {
      const newW = Math.max(120, Math.min(FULL_W, vb.w * factor));
      const newH = Math.max(66, Math.min(FULL_H, vb.h * factor));
      const cx = vb.x + vb.w / 2;
      const cy = vb.y + vb.h / 2;
      return {
        x: Math.max(0, Math.min(FULL_W - newW, Math.round(cx - newW / 2))),
        y: Math.max(0, Math.min(FULL_H - newH, Math.round(cy - newH / 2))),
        w: Math.round(newW),
        h: Math.round(newH),
      };
    });
  };

  const resetWorldView = () => setViewBox({ x: 0, y: 0, w: FULL_W, h: FULL_H });
  const fitRoute = () => setViewBox(computeFitViewBox());

  // Compute total coordinate-based great-circle distance
  const totalDistanceKm = useMemo(() => {
    if (routeStops.length < 2) return flight?.distanceKm || 0;
    let sum = 0;
    for (let i = 0; i < routeStops.length - 1; i++) {
      sum += calcHaversineKm(routeStops[i].lat, routeStops[i].lng, routeStops[i + 1].lat, routeStops[i + 1].lng);
    }
    return sum;
  }, [routeStops, flight?.distanceKm]);

  if (!origin || !dest) {
    return (
      <div className="sw-card rounded-2xl p-8 text-center space-y-2">
        <MapPin className="w-8 h-8 text-[#0284C7] mx-auto" />
        <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
          Select departure and destination airports
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Choose both airports in the search form or pick a destination card to preview the planned flight route.
        </p>
      </div>
    );
  }

  const labelScale = Math.max(0.45, Math.min(1.05, viewBox.w / FULL_W));
  const markerR = 5.5 * labelScale;
  const fontSize = 11 * labelScale;
  const strokeW = 2.6 * labelScale;
  const planeScale = 16 * labelScale;

  return (
    <div className="sw-card rounded-2xl overflow-hidden shadow-md">
      {/* Header */}
      <div className="px-5 py-4 bg-[#0B1F3A] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm text-white">
                {isLiveTracking ? 'Live Aircraft Tracking' : 'Planned Flight Route'}
              </span>
              {flight?.flightNumber && (
                <span className="font-mono text-xs text-sky-300 font-semibold">
                  · {flight.flightNumber}
                </span>
              )}
            </div>
            <p className="text-xs text-sky-100/85 mt-0.5">
              {routeStops.map((s) => `${s.city} (${s.code})`).join(' → ')}
            </p>
          </div>
        </div>

        {/* Zoom & Fit Route controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={fitRoute}
            className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            title="Fit route to map"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fit Route to Map</span>
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.75)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.33)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetWorldView}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="World view"
            aria-label="Reset world view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Honest Disclaimer */}
      <div className="px-5 py-2.5 bg-sky-50 dark:bg-sky-950/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-[#0B1F3A] dark:text-sky-100">
        <Info className="w-4 h-4 text-[#0284C7] shrink-0" />
        <span>
          {isLiveTracking ? (
            <span>Live position feed connected.</span>
          ) : (
            <span>
              <strong>Planned Flight Route:</strong> Estimated great-circle corridor calculated from airport coordinates.
              Live aircraft tracking appears only when a tracking provider is connected.
            </span>
          )}
        </span>
      </div>

      {/* Interactive SVG Map Canvas */}
      <div
        className={`relative w-full ${compact ? 'h-64 sm:h-72' : 'h-72 sm:h-96 md:h-[420px]'} bg-[#081A31] overflow-hidden flex items-center justify-center`}
      >
        <svg
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          className="w-full h-full"
          role="img"
          aria-label={`Planned flight route from ${origin.city} to ${dest.city}`}
        >
          <defs>
            <pattern id="sw-planned-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(186, 230, 253, 0.08)" strokeWidth="0.4" />
            </pattern>
          </defs>

          <rect width={FULL_W} height={FULL_H} fill="url(#sw-planned-grid)" />

          {/* Simplified world landmass silhouettes */}
          <g fill="#153257" stroke="#2D5A91" strokeWidth={0.7 * labelScale}>
            {/* North America */}
            <path d="M 85 88 Q 150 58 245 78 Q 255 128 215 170 Q 185 198 160 208 Q 130 180 100 142 Z" />
            {/* South America */}
            <path d="M 190 230 Q 245 235 270 280 Q 255 340 218 375 Q 190 352 182 298 Z" />
            {/* Europe */}
            <path d="M 365 78 Q 430 68 470 110 Q 455 148 405 152 Q 368 138 365 78 Z" />
            {/* Africa */}
            <path d="M 365 165 Q 430 170 468 225 Q 455 294 422 344 Q 380 326 352 252 Q 345 198 365 165 Z" />
            {/* Arabian Peninsula & India & Asia */}
            <path d="M 465 88 Q 600 68 695 125 Q 685 190 620 226 Q 570 240 545 268 Q 515 245 495 208 Q 455 175 465 88 Z" />
            {/* India sub-shape hint */}
            <path d="M 552 162 L 588 162 L 575 215 L 558 190 Z" fill="#1B3E6C" />
            {/* Australia */}
            <path d="M 640 290 Q 705 284 735 325 Q 715 372 660 362 Q 630 335 640 290 Z" />
          </g>

          {/* Curved Route Arcs + Directional Airplane Icons */}
          {arcs.map((arc, idx) => (
            <g key={`${arc.from.code}-${arc.to.code}-${idx}`}>
              <path
                d={arc.d}
                fill="none"
                stroke={idx === 0 ? '#38BDF8' : '#7DD3FC'}
                strokeWidth={strokeW}
                strokeDasharray={`${5 * labelScale} ${3.5 * labelScale}`}
                strokeLinecap="round"
              />
              {/* Directional airplane icon pointing toward destination */}
              <g transform={`translate(${arc.midX}, ${arc.midY}) rotate(${arc.angleDeg})`}>
                <path
                  d="M 8 0 L -5 -5 L -2 0 L -5 5 Z"
                  fill="#FFFFFF"
                  stroke="#0B1F3A"
                  strokeWidth="0.6"
                  transform={`scale(${planeScale / 12})`}
                />
              </g>
            </g>
          ))}

          {/* Airport Markers (Departure, Intermediate Stops, Destination) */}
          {routeStops.map((stop, idx) => {
            const x = mapLngToX(stop.lng);
            const y = mapLatToY(stop.lat);
            const isOrigin = idx === 0;
            const isDest = idx === routeStops.length - 1;
            const labelYOffset = idx % 2 === 0 ? -9 * labelScale : 14 * labelScale;

            return (
              <g key={`${stop.code}-${idx}`} transform={`translate(${x}, ${y})`}>
                <circle
                  r={markerR * 1.9}
                  fill={isOrigin ? 'rgba(56,189,248,0.22)' : isDest ? 'rgba(2,132,199,0.28)' : 'rgba(255,255,255,0.18)'}
                />
                <circle
                  r={markerR}
                  fill={isOrigin ? '#38BDF8' : isDest ? '#0284C7' : '#F8FAFC'}
                  stroke="#FFFFFF"
                  strokeWidth={1.8 * labelScale}
                />
                <text
                  x={markerR * 1.8}
                  y={labelYOffset}
                  fill="#FFFFFF"
                  fontSize={fontSize}
                  fontWeight="700"
                  fontFamily="sans-serif"
                >
                  {stop.city} ({stop.code})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Route Summary & Segment Breakdown */}
      <div className="p-5 space-y-4 bg-white dark:bg-[#0F172A]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Departure</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white">
              {origin.city} ({origin.code})
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {origin.name}
            </span>
          </div>

          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Destination</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white">
              {dest.city} ({dest.code})
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {dest.name}
            </span>
          </div>

          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Estimated distance</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white tabular-nums">
              {totalDistanceKm.toLocaleString('en-IN')} km
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              {routeStops.length > 2
                ? `${routeStops.length - 2} stop${routeStops.length - 2 > 1 ? 's' : ''} via ${routeStops
                    .slice(1, -1)
                    .map((s) => s.code)
                    .join(', ')}`
                : 'Direct great-circle corridor'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Total duration</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white tabular-nums flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>{flight?.duration || 'Select flight'}</span>
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              {flight?.layoverDuration ? `Includes ${flight.layoverDuration} layover` : flight ? 'Non-stop' : 'Based on schedule'}
            </span>
          </div>
        </div>

        {/* Connecting Segments in Order */}
        {flight?.segments && flight.segments.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Complete journey segments</span>
            </div>
            <div className="space-y-2">
              {flight.segments.map((seg, i) => {
                const segFrom = airports.find((a) => a.code === seg.originAirport);
                const segTo = airports.find((a) => a.code === seg.destinationAirport);
                return (
                  <div key={i} className="space-y-1.5">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                          <Plane className="w-3.5 h-3.5 text-[#0284C7]" />
                          <span>
                            Segment {seg.segmentNumber}: {segFrom?.city || seg.originAirport} ({seg.originAirport}) →{' '}
                            {segTo?.city || seg.destinationAirport} ({seg.destinationAirport})
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {segFrom?.name || seg.originAirport} → {segTo?.name || seg.destinationAirport} · {seg.flightNumber} ·{' '}
                          {seg.departureTime} – {seg.arrivalTime}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="font-bold text-[#0B1F3A] dark:text-sky-300">
                          {seg.duration}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {seg.distanceKm.toLocaleString('en-IN')} km
                        </div>
                      </div>
                    </div>
                    {seg.layoverAfterMinutes && seg.layoverAfterMinutes > 0 && (
                      <div className="px-3 py-1.5 text-[11px] font-semibold text-[#0284C7] dark:text-sky-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          Layover at {segTo?.city || seg.destinationAirport} ({segTo?.name || seg.destinationAirport}):{' '}
                          {Math.floor(seg.layoverAfterMinutes / 60)}h {seg.layoverAfterMinutes % 60}m
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
