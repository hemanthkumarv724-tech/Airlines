import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, CheckCircle2, XCircle, Plane, Download } from 'lucide-react';
import { storage } from '../services/storage';
import { Booking } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface TicketVerificationViewProps {
  onViewBooking?: (booking: Booking) => void;
  onBookFlight?: () => void;
}

export const TicketVerificationView: React.FC<TicketVerificationViewProps> = ({
  onViewBooking,
  onBookFlight,
}) => {
  const { formatPrice } = useLanguage();
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [apiResult, setApiResult] = useState<any>(null);
  const [localBooking, setLocalBooking] = useState<Booking | null>(null);

  const runVerify = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setIsVerifying(true);
    setHasSearched(true);
    setApiResult(null);
    setLocalBooking(null);

    try {
      const res = await fetch(`/api/tickets/verify/${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (res.ok && data.isValid) {
        setApiResult(data);
        const matched = storage.getBookingByRef(data.pnr || trimmed);
        if (matched) setLocalBooking(matched);
      } else {
        setApiResult({ isValid: false, message: data.message || 'No matching record found in the ledger.' });
      }
    } catch {
      setApiResult({ isValid: false, message: 'Unable to reach verification service. Please try again.' });
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    const hash = window.location.hash || '';
    const tokenMatch = hash.match(/token=([A-Za-z0-9\-_]+)/);
    const pnrMatch = hash.match(/pnr=([A-Za-z0-9\-_]+)/);
    const param = tokenMatch?.[1] || pnrMatch?.[1];
    if (param) {
      setQuery(param);
      runVerify(param);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerify(query);
  };

  const recentBookings = storage.getBookings().slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Search Form */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg mb-6">
        <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>SkyWings Global Ticket Verification</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold">Verify an e-ticket or booking reference</h2>
        <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-xl">
          Enter a booking reference (PNR) or QR verification token to check its real status in the backend booking ledger.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter PNR (e.g. SW-DEL1234A) or QR token"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-[#0B1F3A] placeholder-slate-400 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
          <button
            type="submit"
            disabled={isVerifying || !query.trim()}
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {isVerifying ? 'Checking...' : 'Verify Ticket'}
          </button>
        </form>

        {recentBookings.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-sky-200">Your recent references:</span>
            {recentBookings.map((b) => (
              <button
                key={b.bookingRef}
                type="button"
                onClick={() => {
                  setQuery(b.bookingRef);
                  runVerify(b.bookingRef);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-sky-100 font-mono text-[11px] font-semibold cursor-pointer"
              >
                {b.bookingRef}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      {hasSearched && apiResult && (
        apiResult.isValid ? (
          <div className="space-y-5">
            <div className="sw-card rounded-2xl p-6 border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-bold text-[#0B1F3A] dark:text-white">Valid Ticket Record Found</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    PNR: <strong className="font-mono">{apiResult.pnr}</strong> • Ticket:{' '}
                    <strong className="font-mono">{apiResult.ticketNumber}</strong> • {apiResult.verifiedSource}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{apiResult.founderAttribution}</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold uppercase">
                {apiResult.status}
              </span>
            </div>

            <div className="sw-card rounded-2xl p-6 space-y-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Route &amp; flight</span>
                  <div className="text-xl font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2 font-mono">
                    <Plane className="w-4 h-4 text-[#0284C7]" />
                    <span>{apiResult.route}</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {apiResult.airline} • {apiResult.flightNumber} • {apiResult.cabinClass}
                  </div>
                </div>
                <div className="text-left sm:text-right text-xs">
                  <span className="text-slate-500 dark:text-slate-400 block">Departure</span>
                  <span className="font-mono font-bold text-[#0B1F3A] dark:text-white text-sm">
                    {apiResult.departureDate} • {apiResult.departureTime}
                  </span>
                  <span className="block text-slate-500 dark:text-slate-400">
                    Terminal {apiResult.terminal} • Gate {apiResult.gate}
                  </span>
                </div>
              </div>

              {Array.isArray(apiResult.passengers) && apiResult.passengers.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Passenger manifest
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {apiResult.passengers.map((p: any, i: number) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex justify-between"
                      >
                        <span className="font-semibold text-[#0B1F3A] dark:text-white">{p.name}</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">Seat {p.seat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex gap-6">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Total paid</span>
                    <span className="font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                      {formatPrice(Number(apiResult.totalAmount || 0))}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Payment</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 uppercase">
                      {apiResult.paymentStatus}
                    </span>
                  </div>
                </div>

                {localBooking && onViewBooking && (
                  <button
                    type="button"
                    onClick={() => onViewBooking(localBooking)}
                    className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Open E-Ticket</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="sw-card rounded-2xl p-10 text-center border-rose-300 dark:border-rose-800">
            <XCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#0B1F3A] dark:text-white">Ticket Not Found</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {apiResult.message || 'No matching booking reference or verification token exists in the backend ledger.'}
            </p>
            {onBookFlight && (
              <button
                type="button"
                onClick={onBookFlight}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
              >
                Search Flights
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
};
