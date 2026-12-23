import React, { useState } from 'react';
import { Plane, Ticket, Award, Users, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Booking } from '../types';
import { storage } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface UserDashboardProps {
  onViewBooking: (booking: Booking) => void;
  onBookFlight: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ onViewBooking, onBookFlight }) => {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'skymiles' | 'passengers'>('upcoming');
  const [bookings, setBookings] = useState<Booking[]>(() => storage.getBookings(user?.id));
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const refreshBookings = () => {
    setBookings(storage.getBookings(user?.id));
  };

  const handleWebCheckIn = (bookingId: string) => {
    storage.updateBookingCheckIn(bookingId, true);
    refreshBookings();
    setStatusBanner('Web check-in completed. Your boarding pass is ready to view or print.');
  };

  const confirmCancelBooking = async () => {
    if (!cancelTarget) return;
    const fee = Math.round(cancelTarget.totalAmount * 0.15);
    const refund = Math.max(0, cancelTarget.totalAmount - fee);
    try {
      await fetch(`/api/bookings/${encodeURIComponent(cancelTarget.bookingRef)}/cancel`, {
        method: 'POST',
      });
    } catch {
      // Ignore network error if booking only exists in local demo storage
    }
    storage.cancelBooking(cancelTarget.id, refund);
    refreshBookings();
    setStatusBanner(
      `Booking ${cancelTarget.bookingRef} cancelled. Estimated demo refund: ${formatPrice(refund)} (after 15% cancellation fee).`
    );
    setCancelTarget(null);
  };

  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed' || b.status === 'checked-in');
  const pastBookings = bookings.filter((b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'refund-requested');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0284C7] text-white font-bold text-xl flex items-center justify-center shrink-0">
            {(user.name || 'T').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{user.name}</h2>
            <p className="text-xs text-sky-200 mt-0.5">
              {user.email} • {user.phone} • SkyMiles: <span className="font-mono">{user.skyMilesNumber}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-sky-200 block">SkyMiles Balance</span>
            <span className="text-2xl font-bold tabular-nums">{user.skyMilesBalance.toLocaleString('en-IN')}</span>
          </div>
          <button
            type="button"
            onClick={onBookFlight}
            className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plane className="w-4 h-4" />
            <span>Book Flight</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'upcoming' as const, label: `Upcoming (${upcomingBookings.length})`, Icon: Ticket },
          { id: 'past' as const, label: `History & Cancelled (${pastBookings.length})`, Icon: Clock },
          { id: 'skymiles' as const, label: 'SkyMiles Club', Icon: Award },
          { id: 'passengers' as const, label: 'Saved Passengers', Icon: Users },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTab === id
                ? 'bg-[#0B1F3A] text-white dark:bg-sky-500 dark:text-[#0B1F3A]'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Inline Cancel Confirmation */}
      {cancelTarget && (
        <div className="sw-card rounded-2xl p-5 border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-3">
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#0B1F3A] dark:text-white">
                Cancel booking {cancelTarget.bookingRef}?
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                Standard 15% cancellation fee: <strong>{formatPrice(Math.round(cancelTarget.totalAmount * 0.15))}</strong>.
                Estimated refund: <strong>{formatPrice(Math.max(0, cancelTarget.totalAmount - Math.round(cancelTarget.totalAmount * 0.15)))}</strong>.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmCancelBooking}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              Confirm Cancellation
            </button>
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Keep Booking
            </button>
          </div>
        </div>
      )}

      {/* Upcoming Tab */}
      {activeTab === 'upcoming' && (
        <div className="space-y-4">
          {upcomingBookings.length === 0 ? (
            <div className="sw-card rounded-2xl p-12 text-center space-y-3">
              <Plane className="w-10 h-10 text-[#0284C7] mx-auto" />
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">No upcoming flights</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Search routes and complete a booking to see your e-tickets here.
              </p>
              <button
                type="button"
                onClick={onBookFlight}
                className="px-5 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
              >
                Search Flights
              </button>
            </div>
          ) : (
            upcomingBookings.map((booking) => (
              <div key={booking.id} className="sw-card rounded-2xl overflow-hidden">
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-[#0B1F3A] dark:text-sky-300">PNR: {booking.bookingRef}</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 uppercase">
                      {booking.status}
                    </span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">Travel date: {booking.departureDate}</span>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-8 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold font-mono text-[#0B1F3A] dark:text-white">
                          {booking.flight.departureAirport}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {booking.flight.departureTime}
                        </div>
                      </div>
                      <div className="text-center px-3">
                        <div className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">
                          {booking.flight.duration}
                        </div>
                        <div className="w-24 sm:w-32 h-px bg-slate-300 dark:bg-slate-700 my-1.5" />
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{booking.flight.flightNumber}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold font-mono text-[#0B1F3A] dark:text-white">
                          {booking.flight.arrivalAirport}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {booking.flight.arrivalTime}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="capitalize">{booking.selectedClass} Class</span>
                      <span>•</span>
                      <span>{booking.passengers.length} Passenger(s)</span>
                      <span>•</span>
                      <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">
                        {formatPrice(booking.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-4 space-y-2 md:border-l border-slate-200 dark:border-slate-800 md:pl-5">
                    <button
                      type="button"
                      onClick={() => onViewBooking(booking)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>View E-Ticket &amp; QR</span>
                    </button>
                    {!booking.checkInStatus ? (
                      <button
                        type="button"
                        onClick={() => handleWebCheckIn(booking.id)}
                        className="w-full py-2 rounded-xl bg-[#0B1F3A] dark:bg-sky-500/20 text-white dark:text-sky-300 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Web Check-In</span>
                      </button>
                    ) : (
                      <div className="w-full py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold text-center border border-emerald-200 dark:border-emerald-800">
                        Checked In
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="w-full py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel &amp; Refund</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Past / Cancelled Tab */}
      {activeTab === 'past' && (
        <div className="space-y-3">
          {pastBookings.length === 0 ? (
            <div className="sw-card rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No past or cancelled bookings yet.
            </div>
          ) : (
            pastBookings.map((b) => (
              <div
                key={b.id}
                className="sw-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#0B1F3A] dark:text-sky-300">{b.bookingRef}</span>
                    <span className="uppercase font-semibold text-slate-500 dark:text-slate-400">{b.status}</span>
                  </div>
                  <div className="font-bold text-sm text-[#0B1F3A] dark:text-white mt-0.5">
                    {b.flight.departureAirport} → {b.flight.arrivalAirport} • {b.flight.flightNumber}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {b.departureDate} • {formatPrice(b.totalAmount)}
                    {b.refundAmount ? ` • Refund: ${formatPrice(b.refundAmount)}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onViewBooking(b)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-[#0B1F3A] dark:text-white cursor-pointer"
                >
                  View Receipt
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* SkyMiles Tab */}
      {activeTab === 'skymiles' && (
        <div className="sw-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">SkyMiles Member</div>
              <div className="text-2xl font-bold mt-2">{user.skyMilesTier} Tier</div>
              <div className="text-xs font-mono text-sky-200 mt-1">{user.skyMilesNumber}</div>
            </div>
            <div>
              <span className="text-xs text-sky-200 block">Points balance</span>
              <span className="text-3xl font-bold tabular-nums">{user.skyMilesBalance.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="md:col-span-2 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <h3 className="font-bold text-lg text-[#0B1F3A] dark:text-white">How SkyMiles points work</h3>
            <p className="text-xs sm:text-sm leading-relaxed">
              Earn points on eligible bookings and redeem up to ₹2,000 toward future trips during checkout.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              {[
                'Faster passenger auto-fill from your saved profile',
                'Point redemption directly inside checkout',
                'Easy access to past itineraries and PDF e-tickets',
                'Priority visibility for seasonal festival promo codes',
              ].map((item) => (
                <div
                  key={item}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Saved Passengers Tab */}
      {activeTab === 'passengers' && (
        <div className="sw-card rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white">Saved co-passengers</h3>
          {(user.savedPassengers || []).length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No saved passengers yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.savedPassengers.map((sp) => (
                <div
                  key={sp.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="font-bold text-sm text-[#0B1F3A] dark:text-white">
                    {sp.title} {sp.firstName} {sp.lastName}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {sp.email} • {sp.phone}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
