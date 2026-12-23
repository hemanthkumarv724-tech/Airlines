import React, { useEffect, useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, MapPin, CheckCircle2, Globe2 } from 'lucide-react';

export interface AirportMapPoint {
  code: string;
  icaoCode: string;
  name: string;
  city: string;
  state?: string;
  country: string;
  lat: number;
  lng: number;
  airportType: 'international' | 'domestic' | 'regional';
  scheduledService: boolean;
  providerAvailable: boolean;
}

interface GlobalAirportMapProps {
  countryFilter?: string;
  typeFilter?: string;
  onSelectOrigin?: (code: string) => void;
  onSelectDestination?: (code: string) => void;
}

const W = 900;
const H = 440;

const lngToX = (lng: number) => ((lng + 180) / 360) * W;
const latToY = (lat: number) => ((90 - lat) / 180) * H;

export const GlobalAirportMap: React.FC<GlobalAirportMapProps> = ({
  countryFilter = 'all',
  typeFilter = 'all',
  onSelectOrigin,
  onSelectDestination,
}) => {
  const [points, setPoints] = useState<AirportMapPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: W / 2, y: H / 2 });
  const [selected, setSelected] = useState<AirportMapPoint | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(
      `/api/airports/map?country=${encodeURIComponent(countryFilter)}&type=${encodeURIComponent(typeFilter)}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load airport map coordinates.');
        return res.json();
      })
      .then((data) => {
        setPoints(Array.isArray(data?.points) ? data.points : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Map load error.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [countryFilter, typeFilter]);

  // Grid-based spatial clustering so thousands of markers stay silky smooth
  const clusters = useMemo(() => {
    const cellSize = zoom >= 3.5 ? 10 : zoom >= 2 ? 22 : 42;
    const map = new Map<string, { xSum: number; ySum: number; items: AirportMapPoint[] }>();

    for (const p of points) {
      const x = lngToX(p.lng);
      const y = latToY(p.lat);
      const cx = Math.floor(x / cellSize);
      const cy = Math.floor(y / cellSize);
      const key = `${cx}:${cy}`;
      if (!map.has(key)) map.set(key, { xSum: 0, ySum: 0, items: [] });
      const bucket = map.get(key)!;
      bucket.xSum += x;
      bucket.ySum += y;
      bucket.items.push(p);
    }

    return Array.from(map.values()).map((b) => ({
      x: b.xSum / b.items.length,
      y: b.ySum / b.items.length,
      items: b.items,
      hasProvider: b.items.some((i) => i.providerAvailable),
    }));
  }, [points, zoom]);

  const viewW = W / zoom;
  const viewH = H / zoom;
  const vx = Math.max(0, Math.min(W - viewW, center.x - viewW / 2));
  const vy = Math.max(0, Math.min(H - viewH, center.y - viewH / 2));
  const scale = 1 / zoom;

  const focusPoint = (x: number, y: number, nextZoom: number) => {
    setCenter({ x, y });
    setZoom(Math.min(6, Math.max(1, nextZoom)));
  };

  return (
    <div className="sw-card rounded-2xl overflow-hidden shadow-md">
      <div className="px-5 py-3.5 bg-[#0B1F3A] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Globe2 className="w-4 h-4 text-sky-300" />
          <div className="text-xs sm:text-sm font-bold">Global Airport Map (Clustered)</div>
          <span className="text-[11px] text-sky-200 tabular-nums">· {points.length} markers</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-sky-200">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            Booking Provider
          </span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 inline-block" />
            Directory Only
          </span>

          <div className="flex items-center gap-1 ml-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(6, z * 1.5))}
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Zoom in map"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z / 1.5))}
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Zoom out map"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setCenter({ x: W / 2, y: H / 2 });
                setSelected(null);
              }}
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Reset map"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 text-xs text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30">{error}</div>
      )}

      <div className="relative bg-[#081A31] h-72 sm:h-96 overflow-hidden">
        {loading ? (
          <div className="h-full flex items-center justify-center text-xs text-sky-200 animate-pulse">
            Loading clustered airport coordinates...
          </div>
        ) : (
          <svg
            viewBox={`${vx} ${vy} ${viewW} ${viewH}`}
            className="w-full h-full select-none"
            role="img"
            aria-label="World map with clustered airport markers"
          >
            <defs>
              <pattern id="sw-global-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(186, 230, 253, 0.08)" strokeWidth="0.4" />
              </pattern>
            </defs>
            <rect width={W} height={H} fill="url(#sw-global-grid)" />

            <g fill="#153257" stroke="#2D5A91" strokeWidth={0.7 * scale}>
              <path d="M 95 88 Q 170 58 275 78 Q 285 128 242 170 Q 208 198 180 208 Q 145 180 112 142 Z" />
              <path d="M 215 230 Q 275 235 304 280 Q 287 340 245 375 Q 214 352 205 298 Z" />
              <path d="M 410 78 Q 484 68 529 110 Q 512 148 455 152 Q 414 138 410 78 Z" />
              <path d="M 410 165 Q 484 170 526 225 Q 512 294 475 344 Q 427 326 396 252 Q 388 198 410 165 Z" />
              <path d="M 523 88 Q 675 68 782 125 Q 770 190 698 226 Q 641 240 613 268 Q 579 245 557 208 Q 512 175 523 88 Z" />
              <path d="M 621 162 L 661 162 L 647 215 L 628 190 Z" fill="#1C4575" />
              <path d="M 720 290 Q 793 284 827 325 Q 804 372 742 362 Q 708 335 720 290 Z" />
            </g>

            {clusters.map((cluster, idx) => {
              const count = cluster.items.length;
              const isCluster = count > 1;
              const single = cluster.items[0];
              const isSelected = !isCluster && selected?.code === single.code;
              const r = (isCluster ? Math.min(18, 9 + count * 0.9) : isSelected ? 7.5 : 5.5) * scale;

              return (
                <g
                  key={idx}
                  transform={`translate(${cluster.x}, ${cluster.y})`}
                  onClick={() => {
                    if (isCluster) {
                      focusPoint(cluster.x, cluster.y, Math.min(6, zoom * 1.9));
                    } else {
                      setSelected(single);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    r={r * 1.6}
                    fill={cluster.hasProvider ? 'rgba(56,189,248,0.22)' : 'rgba(252,211,77,0.2)'}
                  />
                  <circle
                    r={r}
                    fill={
                      isSelected
                        ? '#FFFFFF'
                        : cluster.hasProvider
                        ? '#38BDF8'
                        : '#FCD34D'
                    }
                    stroke="#0B1F3A"
                    strokeWidth={1.2 * scale}
                  />
                  {isCluster ? (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={9 * scale}
                      fontWeight="700"
                      fill="#071426"
                      fontFamily="sans-serif"
                    >
                      {count}
                    </text>
                  ) : (
                    zoom >= 1.8 && (
                      <text
                        x={r * 1.4}
                        y={3 * scale}
                        fontSize={9 * scale}
                        fontWeight="700"
                        fill="#FFFFFF"
                        fontFamily="monospace"
                      >
                        {single.code}
                      </text>
                    )
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {/* Selected airport floating info card */}
        {selected && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xl text-xs space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-[#0B1F3A] dark:text-sky-300 text-sm">
                    {selected.code}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{selected.icaoCode}</span>
                </div>
                <p className="font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{selected.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  {selected.city}, {selected.state ? `${selected.state}, ` : ''}
                  {selected.country}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              {selected.providerAvailable ? (
                <span className="text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Available through booking provider (Demo)
                </span>
              ) : (
                <span className="text-amber-700 dark:text-amber-300">
                  Directory listing (not directly bookable in demo provider)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              {onSelectOrigin && (
                <button
                  type="button"
                  onClick={() => onSelectOrigin(selected.code)}
                  className="flex-1 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold cursor-pointer"
                >
                  Set as From
                </button>
              )}
              {onSelectDestination && (
                <button
                  type="button"
                  onClick={() => onSelectDestination(selected.code)}
                  className="flex-1 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Set as To
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
