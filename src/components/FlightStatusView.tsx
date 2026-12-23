import React, { useState, useEffect } from 'react';
import { Search, Plane, Info, Clock } from 'lucide-react';
import { Flight } from '../types';

interface FlightStatusViewProps {
  onSelectRoute?: (origin: string, dest: string) => void;
}

export const FlightStatusView: React.FC<FlightStatusViewProps> = ({ onSelectRoute }) => {
  const [query, setQuery] = useState('');
  const [flights, setFlights] = useState<Flight[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [mode, setMode] = useState('demo_schedule');
  const [isLoading, setIsLoading] = useState(false);

  const lookupStatus = async (term: string) => {
    setIsLoading(true);
    try {
      const path = term.trim() ? `/api/flights/status/${encodeURIComponent(term.trim())}` : '/api/flights/status/%20';
      const res = await fetch(path);
      const data = await res.json();
      setFlights(Array.isArray(data.flights) ? data.flights : []);
      setDisclaimer(data.disclaimer || '');
      setMode(data.mode || 'demo_schedule');
    } catch {
      setFlights([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    lookupStatus('');
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupStatus(query);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">Flight Operations</p>
        <h2 className="text-2xl sm:text-3xl font-bold mt-1">Flight Status Lookup</h2>
        <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
          Search by flight number (e.g. SW-101), airport code (e.g. TIR, DEL, DXB), or route (e.g. TIR-DXB).
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Flight number or route (e.g. SW-101, HYD, TIR-DXB)"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-[#0B1F3A] placeholder-slate-400 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            {isLoading ? 'Checking...' : 'Check Status'}
          </button>
        </form>
      </div>

      {disclaimer && (
        <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs text-[#0B1F3A] dark:text-sky-100 flex items-start gap-2">
          <Info className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
          <span>
            <strong>{mode === 'live' ? 'Live Feed:' : 'Demo Schedule Data:'}</strong> {disclaimer}
          </span>
        </div>
      )}

      {flights.length === 0 && !isLoading ? (
        <div className="sw-card rounded-2xl p-10 text-center">
          <Plane className="w-10 h-10 text-[#0284C7] mx-auto mb-2" />
          <h3 className="font-bold text-[#0B1F3A] dark:text-white text-base">No flights found for &ldquo;{query}&rdquo;</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Try SW-101, DEL, HYD, TIR, or DXB.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {flights.map((f) => (
            <div key={f.id} className="sw-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-mono font-bold text-[#0B1F3A] dark:text-sky-300 text-base">{f.flightNumber}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">{f.airlineName}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-white">
                  {f.status}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold font-mono text-[#0B1F3A] dark:text-white">{f.departureAirport}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Dep {f.departureTime} • Terminal {f.terminal}
                  </div>
                </div>
                <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="w-4 h-4 mx-auto text-[#0284C7] mb-1" />
                  <span className="tabular-nums">{f.duration}</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold font-mono text-[#0B1F3A] dark:text-white">{f.arrivalAirport}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Arr {f.arrivalTime} • Gate {f.gate}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">{f.aircraft}</span>
                {onSelectRoute && (
                  <button
                    type="button"
                    onClick={() => onSelectRoute(f.departureAirport, f.arrivalAirport)}
                    className="font-semibold text-[#0284C7] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Book this route
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
