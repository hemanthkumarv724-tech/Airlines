import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Smartphone,
  Building,
  ShieldCheck,
  Tag,
  ArrowLeft,
  Lock,
  Award,
  Clock,
  AlertTriangle,
  ExternalLink,
  Info,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import { AddOnServices, Booking, CabinClass, Flight, Passenger } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { generateQrDataUrl } from '../utils/ticketPdf';

interface PaymentGatewayProps {
  flight: Flight;
  selectedClass: CabinClass;
  passengers: Passenger[];
  addOns: AddOnServices;
  departureDate: string;
  onBack: () => void;
  onPaymentSuccess: (booking: Booking) => void;
}

export type BookingWorkflowState =
  | 'Draft'
  | 'Pending Payment'
  | 'Payment Processing'
  | 'Paid'
  | 'Booking Pending'
  | 'Confirmed'
  | 'Failed'
  | 'Cancelled'
  | 'Refund Pending';

export const PaymentGateway: React.FC<PaymentGatewayProps> = ({
  flight,
  selectedClass,
  passengers,
  addOns,
  departureDate,
  onBack,
  onPaymentSuccess,
}) => {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'skymiles'>('upi');
  const [upiApp, setUpiApp] = useState<'gpay' | 'phonepe' | 'upi' | 'qr'>('qr');
  const [upiId, setUpiId] = useState('');

  // Empty card inputs by default — never pre-filled and never persisted/sent to backend
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Offer validation through backend
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string>('');
  const [promoValid, setPromoValid] = useState<boolean>(false);

  const [useMiles, setUseMiles] = useState(false);
  const milesDiscount = useMiles ? Math.min(2000, Math.floor((user?.skyMilesBalance || 0) / 10)) : 0;

  const [workflowState, setWorkflowState] = useState<BookingWorkflowState>('Pending Payment');
  const [reservationTimer, setReservationTimer] = useState<number>(900);
  const [intentId, setIntentId] = useState<string | null>(null);
  const [sandboxMode, setSandboxMode] = useState<boolean>(true);
  const [upiOrder, setUpiOrder] = useState<{
    orderId: string;
    upiUri: string;
    gpayIntent: string;
    phonepeIntent: string;
    payeeVpa: string;
  } | null>(null);
  const [upiQrImage, setUpiQrImage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Financial calculations
  const basePricePerPax = flight.prices[selectedClass];
  const baseTotal = basePricePerPax * passengers.length;
  const taxesTotal = Math.round(baseTotal * 0.12);

  const baggageCost = addOns.extraBaggageKg * 450;
  const insuranceCost = addOns.travelInsurance ? 399 * passengers.length : 0;
  const loungeCost = addOns.loungeAccess && selectedClass === 'economy' ? 1499 * passengers.length : 0;
  const priorityCost = addOns.priorityBoarding && selectedClass === 'economy' ? 499 * passengers.length : 0;
  const wifiCost = addOns.wifiPass && selectedClass !== 'firstClass' ? 299 * passengers.length : 0;
  const carbonCost = addOns.carbonOffset ? 99 * passengers.length : 0;
  const addOnsTotal = baggageCost + insuranceCost + loungeCost + priorityCost + wifiCost + carbonCost;

  const subTotal = baseTotal + taxesTotal + addOnsTotal;
  const totalDiscount = promoDiscount + milesDiscount;
  const finalAmount = Math.max(0, subTotal - totalDiscount);

  // Create booking intent & payment order for real scannable UPI QR
  useEffect(() => {
    let active = true;
    fetch('/api/bookings/create-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        flightId: flight.id,
        departureDate,
        totalAmount: finalAmount,
        cabinClass: selectedClass,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.intentId) setIntentId(data.intentId);
      })
      .catch(() => {});

    fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: finalAmount,
        flightNumber: flight.flightNumber,
        passengerName: `${passengers[0]?.firstName || ''} ${passengers[0]?.lastName || ''}`.trim(),
      }),
    })
      .then((res) => res.json())
      .then(async (order) => {
        if (!active || !order.orderId) return;
        setSandboxMode(Boolean(order.sandboxMode));
        setUpiOrder({
          orderId: order.orderId,
          upiUri: order.upiUri,
          gpayIntent: order.gpayIntent,
          phonepeIntent: order.phonepeIntent,
          payeeVpa: order.payeeVpa,
        });
        try {
          const qr = await generateQrDataUrl(order.upiUri);
          if (active) setUpiQrImage(qr);
        } catch {
          // Ignore canvas fallback errors
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [flight.id, flight.flightNumber, departureDate, finalAmount, selectedClass]);

  useEffect(() => {
    if (reservationTimer <= 0) {
      setWorkflowState('Cancelled');
      setErrorMessage('Your 15-minute fare hold expired. Please return and reselect your flight.');
      return;
    }
    const timer = setInterval(() => setReservationTimer((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [reservationTimer]);

  const handleApplyPromo = async () => {
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch('/api/offers/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, bookingValue: subTotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedPromo(data.offer.code);
        setPromoDiscount(data.discountAmount);
        setPromoValid(true);
        setPromoMessage(`${data.offer.code} applied. You save ${formatPrice(data.discountAmount)}.`);
      } else {
        setAppliedPromo(null);
        setPromoDiscount(0);
        setPromoValid(false);
        setPromoMessage(data.message || 'Promo code is not valid for this booking.');
      }
    } catch {
      setPromoValid(false);
      setPromoMessage('Could not validate promo code. Please try again.');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoDiscount(0);
    setPromoValid(false);
    setPromoMessage('');
    setPromoCodeInput('');
  };

  const paymentMethodLabel = () => {
    if (paymentMethod === 'upi') return `UPI (${upiApp.toUpperCase()})`;
    if (paymentMethod === 'card') return 'Debit/Credit Card';
    if (paymentMethod === 'netbanking') return `Net Banking (${selectedBank})`;
    return 'SkyMiles Points';
  };

  const handleProcessPayment = async (simulateOutcome: 'success' | 'failed' | 'cancelled' = 'success') => {
    setErrorMessage(null);
    setStatusNote(null);

    if (simulateOutcome === 'success' && paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 13 || !cardHolder.trim() || !/^\d{2}\/\d{2}$/.test(expiry.trim()) || cvv.trim().length < 3) {
        setErrorMessage('Enter card number, cardholder name, expiry (MM/YY), and CVV to continue in sandbox mode.');
        return;
      }
    }

    setWorkflowState('Payment Processing');

    try {
      let orderId = upiOrder?.orderId;
      if (!orderId) {
        const orderRes = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: finalAmount,
            flightNumber: flight.flightNumber,
            intentId,
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.orderId) {
          throw new Error('Could not initialize payment order.');
        }
        orderId = orderData.orderId;
      }

      const txnId = `TXN_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;

      // Card number, expiry, and CVV are intentionally NEVER sent to the server
      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          transactionId: txnId,
          paymentMethod: paymentMethodLabel(),
          amount: finalAmount,
          simulateOutcome,
        }),
      });
      const verifyData = await verifyRes.json();

      if (simulateOutcome === 'cancelled' || verifyData.paymentStatus === 'cancelled') {
        setWorkflowState('Cancelled');
        setStatusNote(verifyData.message || 'Payment cancelled. No booking was issued.');
        return;
      }

      if (!verifyRes.ok || !verifyData.success) {
        setWorkflowState('Failed');
        setErrorMessage(verifyData.message || 'Payment authorization declined.');
        return;
      }

      setWorkflowState('Booking Pending');
      const confirmRes = await fetch('/api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flight,
          departureDate,
          selectedClass,
          passengers,
          addOns,
          baseFare: baseTotal,
          taxes: taxesTotal,
          addOnsTotal,
          discountTotal: totalDiscount,
          totalAmount: finalAmount,
          promoCode: appliedPromo || undefined,
          paymentMethod: paymentMethodLabel(),
          transactionId: txnId,
        }),
      });
      const confirmData = await confirmRes.json();

      if (!confirmRes.ok || !confirmData.success) {
        throw new Error(confirmData.message || 'Booking confirmation failed.');
      }

      const confirmedBooking: Booking & { qrToken?: string; sandboxMode?: boolean } = {
        id: confirmData.booking?.id || `bk-${Date.now()}`,
        bookingRef: confirmData.pnr,
        userId: user?.id,
        flightId: flight.id,
        flight,
        departureDate,
        tripType: 'one-way',
        selectedClass,
        passengers,
        addOns,
        baseFare: baseTotal,
        taxes: taxesTotal,
        addOnsTotal,
        discountTotal: totalDiscount,
        totalAmount: finalAmount,
        promoCode: appliedPromo || undefined,
        paymentMethod: paymentMethodLabel(),
        paymentStatus: 'paid',
        transactionId: txnId,
        bookingDate: new Date().toISOString().split('T')[0],
        status: 'confirmed',
        checkInStatus: false,
        boardingPassIssued: true,
        gate: flight.gate,
        terminal: flight.terminal,
        qrToken: confirmData.qrToken,
        sandboxMode: confirmData.sandboxMode,
      };

      setWorkflowState('Confirmed');
      onPaymentSuccess(confirmedBooking);
    } catch (err: any) {
      setWorkflowState('Failed');
      setErrorMessage(err.message || 'Unexpected checkout error.');
    }
  };

  const mins = Math.floor(reservationTimer / 60);
  const secs = String(reservationTimer % 60).padStart(2, '0');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress Steps */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center justify-between text-xs font-semibold mb-4">
          <div className="flex items-center gap-2 text-[#0284C7] dark:text-sky-400">
            <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center font-bold">1</span>
            <span>Flight</span>
          </div>
          <div className="flex-1 h-px bg-[#0284C7] mx-3" />
          <div className="flex items-center gap-2 text-[#0284C7] dark:text-sky-400">
            <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center font-bold">2</span>
            <span>Passengers</span>
          </div>
          <div className="flex-1 h-px bg-[#0284C7] mx-3" />
          <div className="flex items-center gap-2 text-[#0B1F3A] dark:text-white">
            <span className="w-6 h-6 rounded-full bg-[#0B1F3A] dark:bg-sky-400 text-white dark:text-[#0B1F3A] flex items-center justify-center font-bold">
              3
            </span>
            <span>Payment</span>
          </div>
        </div>

        {/* Sandbox / Demo Notice */}
        {sandboxMode && (
          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs text-[#0B1F3A] dark:text-sky-100 flex items-start gap-2.5 mb-3">
            <Info className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
            <div>
              <strong>Sandbox / Demo Checkout:</strong> No live payment gateway keys are configured, so no real money is
              charged. Use the outcome buttons below to test Success, Failure, and Cancel flows end-to-end.
            </div>
          </div>
        )}

        <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Clock className="w-4 h-4 text-[#0284C7]" />
            <span>Fare hold timer:</span>
            <span className="font-mono font-bold text-[#0B1F3A] dark:text-white tabular-nums">
              {mins}:{secs}
            </span>
          </div>
          <span className="font-semibold text-slate-500 dark:text-slate-400">Status: {workflowState}</span>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setWorkflowState('Pending Payment');
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusNote && (
        <div className="mb-5 p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs flex items-center gap-2">
          <XCircle className="w-4 h-4 text-slate-500 shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Payment Methods */}
        <div className="lg:col-span-8 space-y-6">
          <div className="sw-card rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#0284C7]" />
                  <span>Select payment method</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Card details are never stored on SkyWings Global servers.
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Backend verified</span>
              </span>
            </div>

            {/* Method Tabs */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'upi' as const, label: 'UPI / QR', Icon: Smartphone },
                { id: 'card' as const, label: 'Debit / Credit', Icon: CreditCard },
                { id: 'netbanking' as const, label: 'Net Banking', Icon: Building },
                { id: 'skymiles' as const, label: 'SkyMiles', Icon: Award },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    paymentMethod === id
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-sky-500 dark:text-[#0B1F3A] dark:border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* UPI Panel */}
            {paymentMethod === 'upi' && (
              <div className="mt-5 p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'qr' as const, label: 'UPI QR Code' },
                    { id: 'gpay' as const, label: 'Google Pay' },
                    { id: 'phonepe' as const, label: 'PhonePe' },
                    { id: 'upi' as const, label: 'Enter UPI ID' },
                  ].map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setUpiApp(app.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        upiApp === app.id
                          ? 'bg-[#0284C7] text-white border-[#0284C7]'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {app.label}
                    </button>
                  ))}
                </div>

                {upiApp === 'qr' ? (
                  <div className="text-center py-4">
                    <div className="inline-block bg-white p-3 rounded-2xl border border-slate-300 shadow-sm">
                      {upiQrImage ? (
                        <img
                          src={upiQrImage}
                          alt="Scannable UPI payment QR code"
                          className="w-48 h-48 object-contain"
                        />
                      ) : (
                        <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-500">
                          Generating QR code...
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#0B1F3A] dark:text-white mt-3">
                      Amount: <span className="tabular-nums">{formatPrice(finalAmount)}</span> • VPA:{' '}
                      <span className="font-mono">{upiOrder?.payeeVpa || 'skywings.sandbox@upi'}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                      This QR encodes a valid UPI payload for demo testing. Do not transfer real funds to the sandbox VPA.
                    </p>
                  </div>
                ) : upiApp === 'upi' ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">UPI ID / VPA</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@bank"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-600 dark:text-slate-300">
                      On supported mobile devices, you can open {upiApp === 'gpay' ? 'Google Pay' : 'PhonePe'} directly. On
                      desktop browsers, switch to <strong>UPI QR Code</strong> above.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={upiApp === 'gpay' ? upiOrder?.gpayIntent || '#' : upiOrder?.phonepeIntent || '#'}
                        className="px-3.5 py-2 rounded-lg bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] font-semibold inline-flex items-center gap-1.5"
                      >
                        <span>Open {upiApp === 'gpay' ? 'Google Pay' : 'PhonePe'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Card Panel (always blank initially, never persisted) */}
            {paymentMethod === 'card' && (
              <div className="mt-5 p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Enter any test card details for sandbox validation. Raw card numbers and CVVs are discarded locally and never
                  sent to the backend.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Card number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Enter card number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Cardholder name
                    </label>
                    <input
                      type="text"
                      autoComplete="off"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Name on card"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        autoComplete="off"
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">CVV</label>
                      <input
                        type="password"
                        autoComplete="off"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="CVV"
                        className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking */}
            {paymentMethod === 'netbanking' && (
              <div className="mt-5 p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Choose your bank
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'].map(
                    (bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                          selectedBank === bank
                            ? 'bg-[#0284C7] text-white border-[#0284C7]'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {bank}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* SkyMiles */}
            {paymentMethod === 'skymiles' && (
              <div className="mt-5 p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-[#0B1F3A] dark:text-white">SkyMiles balance</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {(user?.skyMilesBalance || 0).toLocaleString('en-IN')} points available (redeem up to ₹2,000)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUseMiles((v) => !v)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    useMiles
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-white'
                  }`}
                >
                  {useMiles ? 'Applied' : 'Redeem points'}
                </button>
              </div>
            )}
          </div>

          {/* Promo Code */}
          <div className="sw-card rounded-2xl p-6">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-[#0284C7]" />
              <span>Festival promo code</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. DIWALI35, SANKRANTI20, DUSSEHRA25"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono font-semibold text-[#0B1F3A] dark:text-white uppercase focus:outline-none focus:border-[#0284C7]"
              />
              {appliedPromo ? (
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] text-xs font-bold cursor-pointer"
                >
                  Apply
                </button>
              )}
            </div>
            {promoMessage && (
              <p
                className={`mt-2 text-xs font-medium ${
                  promoValid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {promoMessage}
              </p>
            )}
          </div>
        </div>

        {/* Right: Order Summary & Actions */}
        <div className="lg:col-span-4">
          <div className="sw-card rounded-2xl p-6 sticky top-24 space-y-4">
            <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Fare summary
            </h3>

            <div className="text-xs space-y-1 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="font-bold text-[#0B1F3A] dark:text-white">
                {flight.airlineName} • {flight.flightNumber}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {flight.departureAirport} → {flight.arrivalAirport} ({departureDate})
              </div>
              <div className="text-slate-500 dark:text-slate-400 capitalize">
                {selectedClass} • {passengers.length} passenger{passengers.length > 1 ? 's' : ''}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Base fare</span>
                <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">{formatPrice(baseTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Taxes & airport fees (12%)</span>
                <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">{formatPrice(taxesTotal)}</span>
              </div>
              {addOnsTotal > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Add-on services</span>
                  <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">
                    +{formatPrice(addOnsTotal)}
                  </span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Promo ({appliedPromo})</span>
                  <span className="tabular-nums">-{formatPrice(promoDiscount)}</span>
                </div>
              )}
              {milesDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>SkyMiles redemption</span>
                  <span className="tabular-nums">-{formatPrice(milesDiscount)}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total payable</span>
              <span className="text-2xl font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                {formatPrice(finalAmount)}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={workflowState === 'Payment Processing' || workflowState === 'Booking Pending'}
                onClick={() => handleProcessPayment('success')}
                className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {workflowState === 'Payment Processing' || workflowState === 'Booking Pending'
                    ? 'Processing...'
                    : sandboxMode
                    ? `Simulate Success (${formatPrice(finalAmount)})`
                    : `Pay ${formatPrice(finalAmount)}`}
                </span>
              </button>

              {sandboxMode && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={workflowState === 'Payment Processing' || workflowState === 'Booking Pending'}
                    onClick={() => handleProcessPayment('failed')}
                    className="py-2 px-3 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Simulate Failure
                  </button>
                  <button
                    type="button"
                    disabled={workflowState === 'Payment Processing' || workflowState === 'Booking Pending'}
                    onClick={() => handleProcessPayment('cancelled')}
                    className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Simulate Cancel
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to passenger details</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
