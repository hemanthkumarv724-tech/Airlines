import React, { useState, useEffect } from 'react';
import {
  Plane,
  CheckCircle2,
  Download,
  Printer,
  Share2,
  QrCode,
  ArrowRight,
  Check,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Booking } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { storage } from '../services/storage';
import { generateQrDataUrl, downloadTicketPdf } from '../utils/ticketPdf';

interface TicketConfirmationProps {
  booking: Booking & { qrToken?: string; sandboxMode?: boolean };
  onGoToDashboard: () => void;
  onBookAnother: () => void;
  onVerifyTicket?: (tokenOrPnr: string) => void;
}

export const TicketConfirmation: React.FC<TicketConfirmationProps> = ({
  booking,
  onGoToDashboard,
  onBookAnother,
  onVerifyTicket,
}) => {
  const { formatPrice } = useLanguage();
  const { flight, passengers, selectedClass } = booking;
  const companyProfile = storage.getCompanyProfile();

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const verifyKey = booking.qrToken ? `token=${encodeURIComponent(booking.qrToken)}` : `pnr=${encodeURIComponent(booking.bookingRef)}`;
  const verificationUrl = `${window.location.origin}/#verify?${verifyKey}`;

  useEffect(() => {
    let active = true;
    generateQrDataUrl(verificationUrl)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [verificationUrl]);

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      await downloadTicketPdf(booking, {
        founderName: companyProfile.founder_name,
        verificationUrl,
        qrToken: booking.qrToken,
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `SkyWings Global E-Ticket — ${booking.bookingRef}`,
          text: `Flight ${flight.flightNumber} ${flight.departureAirport} to ${flight.arrivalAirport} on ${booking.departureDate}.`,
          url: verificationUrl,
        })
        .catch(() => {});
    } else {
      navigator.clipboard?.writeText(verificationUrl).catch(() => {});
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    }
  };

  const handleVerifyClick = () => {
    if (onVerifyTicket) {
      onVerifyTicket(booking.qrToken || booking.bookingRef);
    } else {
      window.location.hash = `verify?${verifyKey}`;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Confirmation Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg mb-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Booking Confirmed</h2>
            <p className="text-xs sm:text-sm text-sky-100/85 mt-1">
              E-ticket issued for {passengers[0]?.firstName} {passengers[0]?.lastName}.
              {booking.sandboxMode !== false && ' (Sandbox/Demo booking record — no live airline PNR or charge.)'}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-[11px] uppercase tracking-wider text-sky-200 block">Booking Reference</span>
          <span className="font-mono text-2xl font-bold bg-white/10 px-4 py-1.5 rounded-xl inline-block mt-1 border border-white/20">
            {booking.bookingRef}
          </span>
        </div>
      </div>

      {copySuccess && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Verification link copied to clipboard.</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={handleDownloadPdf}
            className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{pdfBusy ? 'Preparing PDF...' : 'Download Ticket (PDF)'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white font-semibold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Ticket</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white font-semibold text-xs flex items-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>View QR Code</span>
          </button>

          <button
            type="button"
            onClick={handleVerifyClick}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0284C7] dark:text-sky-400 font-semibold text-xs flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Scan & Verify Ticket</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBookAnother}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            Book Another
          </button>
          <button
            type="button"
            onClick={onGoToDashboard}
            className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>My Bookings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Printable Boarding Pass Card */}
      <div className="sw-card rounded-2xl overflow-hidden shadow-lg print:shadow-none print:border-slate-400">
        <div className="bg-[#0B1F3A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0284C7] flex items-center justify-center">
              <Plane className="w-5 h-5 -rotate-45" />
            </div>
            <div>
              <div className="font-bold text-lg leading-tight">SkyWings Global</div>
              <div className="text-[11px] text-sky-200">
                Your Journey Starts Here • Founded &amp; Led by {companyProfile.founder_name}
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/20 px-3 py-1 rounded-lg">
            {selectedClass} Class
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-dashed divide-slate-300 dark:divide-slate-700">
          {/* Main Pass */}
          <div className="md:col-span-8 p-6 space-y-6">
            <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-3xl font-bold font-mono text-[#0B1F3A] dark:text-white">{flight.departureAirport}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Departure</div>
              </div>
              <div className="flex flex-col items-center px-4">
                <span className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">{flight.duration}</span>
                <div className="w-24 sm:w-36 h-px bg-[#0284C7] my-2 relative flex items-center justify-center">
                  <Plane className="w-4 h-4 text-[#0284C7] bg-white dark:bg-[#0F172A] px-0.5 rotate-90" />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {flight.distanceKm} km • {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}
                </span>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold font-mono text-[#0B1F3A] dark:text-white">{flight.arrivalAirport}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Arrival</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Flight</span>
                <span className="font-mono font-bold text-[#0B1F3A] dark:text-white text-sm">{flight.flightNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Date</span>
                <span className="font-mono font-bold text-[#0B1F3A] dark:text-white text-sm tabular-nums">
                  {booking.departureDate}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Dep / Arr</span>
                <span className="font-mono font-bold text-[#0B1F3A] dark:text-white text-sm tabular-nums">
                  {flight.departureTime} / {flight.arrivalTime}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Terminal / Gate</span>
                <span className="font-mono font-bold text-[#0B1F3A] dark:text-white text-sm">
                  {booking.terminal || flight.terminal} / {booking.gate || flight.gate}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Passengers ({passengers.length})
              </div>
              {passengers.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="font-semibold text-[#0B1F3A] dark:text-white">
                    {idx + 1}. {p.title} {p.firstName} {p.lastName}
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 font-mono">
                    <span>Seat {p.seatNumber || 'Auto'}</span>
                    <span className="font-sans">{p.mealPreference || 'Standard'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Stub with Real Scannable QR */}
          <div className="md:col-span-4 p-6 bg-slate-50 dark:bg-slate-900/70 flex flex-col justify-between gap-6">
            <div className="space-y-3 text-xs">
              <div className="flex justify-between font-mono font-bold text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800">
                <span>E-TICKET STUB</span>
                <span className="text-[#0284C7] dark:text-sky-400">{flight.flightNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Primary passenger</span>
                <span className="font-bold text-[#0B1F3A] dark:text-white">
                  {passengers[0]?.firstName} {passengers[0]?.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Paid amount</span>
                  <span className="font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums text-sm">
                    {formatPrice(booking.totalAmount)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 dark:text-slate-400 block">Payment</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 capitalize">
                    {booking.paymentStatus}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Transaction ID</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all">
                  {booking.transactionId}
                </span>
              </div>
            </div>

            <div className="text-center pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="inline-block bg-white p-2.5 rounded-xl border border-slate-300 shadow-sm">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Verification QR code for ${booking.bookingRef}`}
                    className="w-32 h-32 object-contain mx-auto"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center text-xs text-slate-500">Loading QR...</div>
                )}
              </div>
              <p className="mt-2 font-mono text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {booking.bookingRef} • Scan to verify
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white">Ticket Verification QR</h3>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="inline-block bg-white p-3 rounded-2xl border border-slate-300">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Scannable ticket QR" className="w-56 h-56 object-contain" />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-500">Generating QR...</div>
              )}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono">{booking.bookingRef}</div>
            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                handleVerifyClick();
              }}
              className="w-full py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
            >
              Open Verification Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
