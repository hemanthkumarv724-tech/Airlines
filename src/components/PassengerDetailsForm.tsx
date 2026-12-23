import React, { useState } from 'react';
import {
  Luggage,
  ShieldCheck,
  Coffee,
  Wifi,
  Leaf,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { AddOnServices, CabinClass, Flight, Passenger } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface PassengerDetailsFormProps {
  flight: Flight;
  selectedClass: CabinClass;
  departureDate: string;
  initialPassengers: Passenger[];
  onBack: () => void;
  onProceedToPayment: (passengers: Passenger[], addOns: AddOnServices, promoCode?: string) => void;
  onOpenSeatModal: () => void;
}

export const PassengerDetailsForm: React.FC<PassengerDetailsFormProps> = ({
  flight,
  selectedClass,
  departureDate,
  initialPassengers,
  onBack,
  onProceedToPayment,
  onOpenSeatModal,
}) => {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();
  const [validationError, setValidationError] = useState<string | null>(null);

  const [passengers, setPassengers] = useState<Passenger[]>(() => {
    if (initialPassengers.length > 0) return initialPassengers;
    const parts = (user?.name || '').trim().split(/\s+/);
    return [
      {
        id: 'p-1',
        title: 'Mr',
        firstName: parts[0] || '',
        lastName: parts.slice(1).join(' ') || '',
        type: 'adult',
        email: user?.email || '',
        phone: user?.phone || '',
        nationality: 'Indian',
        frequentFlyerNo: user?.skyMilesNumber || '',
        mealPreference: 'Vegetarian Indian',
        specialAssistance: 'None',
        seatNumber: '12A',
      },
    ];
  });

  const [addOns, setAddOns] = useState<AddOnServices>({
    extraBaggageKg: 0,
    travelInsurance: false,
    loungeAccess: selectedClass === 'firstClass' || selectedClass === 'business',
    priorityBoarding: selectedClass === 'firstClass' || selectedClass === 'business',
    wifiPass: selectedClass === 'firstClass',
    carbonOffset: false,
  });

  const updatePassenger = (index: number, field: keyof Passenger, value: any) => {
    setPassengers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addAnotherPassenger = () => {
    const newId = `p-${Date.now()}-${passengers.length + 1}`;
    setPassengers((prev) => [
      ...prev,
      {
        id: newId,
        title: 'Mr',
        firstName: '',
        lastName: '',
        type: 'adult',
        email: user?.email || '',
        phone: user?.phone || '',
        mealPreference: 'Vegetarian Indian',
        specialAssistance: 'None',
        seatNumber: `14${['A', 'B', 'C', 'D', 'E', 'F'][prev.length % 6]}`,
      },
    ]);
  };

  const removePassenger = (index: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== index));
  };

  const loadSavedPassenger = (saved: Passenger, index: number) => {
    setPassengers((prev) => {
      const next = [...prev];
      next[index] = { ...saved, id: next[index].id, seatNumber: next[index].seatNumber };
      return next;
    });
  };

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
  const grandTotal = baseTotal + taxesTotal + addOnsTotal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim() || !p.email.trim() || !p.phone.trim()) {
        setValidationError(`Please complete First Name, Last Name, Email, and Phone for Passenger ${i + 1}.`);
        return;
      }
    }
    setValidationError(null);
    onProceedToPayment(passengers, addOns);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-7 max-w-2xl mx-auto text-xs font-semibold">
        <div className="flex items-center gap-2 text-[#0284C7] dark:text-sky-400">
          <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center font-bold">1</span>
          <span>Flight</span>
        </div>
        <div className="flex-1 h-px bg-[#0284C7] mx-3" />
        <div className="flex items-center gap-2 text-[#0B1F3A] dark:text-white">
          <span className="w-6 h-6 rounded-full bg-[#0B1F3A] dark:bg-sky-400 text-white dark:text-[#0B1F3A] flex items-center justify-center font-bold">
            2
          </span>
          <span>Passengers</span>
        </div>
        <div className="flex-1 h-px bg-slate-300 dark:bg-slate-700 mx-3" />
        <div className="flex items-center gap-2 text-slate-400">
          <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold">
            3
          </span>
          <span>Payment</span>
        </div>
      </div>

      {validationError && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {passengers.map((passenger, pIdx) => (
            <div key={passenger.id} className="sw-card rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] font-bold flex items-center justify-center text-xs">
                    {pIdx + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-[#0B1F3A] dark:text-white text-sm sm:text-base">
                      Passenger {pIdx + 1} ({passenger.type.toUpperCase()})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Enter name exactly as shown on government ID</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {user?.savedPassengers && user.savedPassengers.length > 0 && (
                    <select
                      onChange={(e) => {
                        const saved = user.savedPassengers.find((sp) => sp.id === e.target.value);
                        if (saved) loadSavedPassenger(saved, pIdx);
                      }}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0284C7] dark:text-sky-400 cursor-pointer"
                    >
                      <option value="">Load saved traveler</option>
                      {user.savedPassengers.map((sp) => (
                        <option key={sp.id} value={sp.id}>
                          {sp.firstName} {sp.lastName}
                        </option>
                      ))}
                    </select>
                  )}

                  {passengers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePassenger(pIdx)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label="Remove passenger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Title</label>
                  <select
                    value={passenger.title}
                    onChange={(e) => updatePassenger(pIdx, 'title', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Mr">Mr.</option>
                    <option value="Mrs">Mrs.</option>
                    <option value="Ms">Ms.</option>
                    <option value="Dr">Dr.</option>
                    <option value="Master">Master</option>
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    First / Given Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={passenger.firstName}
                    onChange={(e) => updatePassenger(pIdx, 'firstName', e.target.value)}
                    placeholder="First name"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Last / Surname *
                  </label>
                  <input
                    type="text"
                    required
                    value={passenger.lastName}
                    onChange={(e) => updatePassenger(pIdx, 'lastName', e.target.value)}
                    placeholder="Last name"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={passenger.email}
                    onChange={(e) => updatePassenger(pIdx, 'email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={passenger.phone}
                    onChange={(e) => updatePassenger(pIdx, 'phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Passport / Govt ID
                  </label>
                  <input
                    type="text"
                    value={passenger.passportNumber || ''}
                    onChange={(e) => updatePassenger(pIdx, 'passportNumber', e.target.value)}
                    placeholder="Optional for domestic"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Meal Preference
                  </label>
                  <select
                    value={passenger.mealPreference}
                    onChange={(e) => updatePassenger(pIdx, 'mealPreference', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Vegetarian Indian">Vegetarian Indian</option>
                    <option value="Hindu Non-Vegetarian">Non-Vegetarian Indian</option>
                    <option value="Jain Vegetarian">Jain Vegetarian</option>
                    <option value="Halal Certified">Halal Meal</option>
                    <option value="Continental">Continental</option>
                    <option value="Gluten-Free">Gluten-Free</option>
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Selected Seat
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={passenger.seatNumber || 'Auto'}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xs text-[#0284C7] dark:text-sky-400"
                    />
                    <button
                      type="button"
                      onClick={onOpenSeatModal}
                      className="px-3 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#0B1F3A] text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      Seats
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addAnotherPassenger}
            className="w-full py-3 rounded-2xl border border-dashed border-slate-400 dark:border-slate-700 hover:border-[#0284C7] text-[#0B1F3A] dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#0284C7]" />
            <span>Add another passenger</span>
          </button>

          {/* Optional Add-ons */}
          <div className="sw-card rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="font-bold text-[#0B1F3A] dark:text-white text-base">Optional travel add-ons</h3>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Luggage className="w-5 h-5 text-[#0284C7]" />
                <div>
                  <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">Extra checked baggage</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">₹450 per additional kg</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 5, 10, 15, 20].map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    onClick={() => setAddOns((a) => ({ ...a, extraBaggageKg: kg }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      addOns.extraBaggageKg === kg
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {kg === 0 ? 'None' : `+${kg}kg`}
                  </button>
                ))}
              </div>
            </div>

            {[
              {
                key: 'travelInsurance' as const,
                Icon: ShieldCheck,
                title: 'Travel Protection Plan',
                desc: 'Optional trip cancellation and baggage delay coverage.',
                price: '₹399 / pax',
              },
              {
                key: 'loungeAccess' as const,
                Icon: Coffee,
                title: 'Airport Lounge Access',
                desc: 'Relax prior to boarding with refreshments and seating.',
                price: selectedClass !== 'economy' ? 'Included' : '₹1,499 / pax',
              },
              {
                key: 'wifiPass' as const,
                Icon: Wifi,
                title: 'In-Flight Wi-Fi Pass',
                desc: 'Messaging and light browsing where equipped.',
                price: selectedClass === 'firstClass' ? 'Included' : '₹299 / pax',
              },
              {
                key: 'carbonOffset' as const,
                Icon: Leaf,
                title: 'Carbon Offset Contribution',
                desc: 'Optional contribution toward environmental offset programs.',
                price: '₹99 / pax',
              },
            ].map(({ key, Icon, title, desc, price }) => {
              const active = addOns[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAddOns((a) => ({ ...a, [key]: !a[key] }))}
                  className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-950/50 border-[#0284C7]'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-[#0284C7] shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">{title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{desc}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-[#0B1F3A] dark:text-sky-300 block tabular-nums">{price}</span>
                    <span className="text-[11px] text-[#0284C7] font-semibold">{active ? 'Added' : 'Add'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Fare Breakdown */}
        <div className="lg:col-span-4">
          <div className="sw-card rounded-2xl p-6 sticky top-24 space-y-4">
            <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Fare breakdown
            </h3>

            <div className="text-xs space-y-1 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex justify-between font-bold text-[#0B1F3A] dark:text-white">
                <span>{flight.flightNumber}</span>
                <span className="capitalize text-[#0284C7] dark:text-sky-400">{selectedClass}</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400">
                {flight.departureAirport} → {flight.arrivalAirport} • {departureDate}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>
                  Base fare ({passengers.length} pax)
                </span>
                <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">{formatPrice(baseTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Taxes &amp; fees (12%)</span>
                <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">{formatPrice(taxesTotal)}</span>
              </div>
              {addOnsTotal > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Add-ons</span>
                  <span className="font-semibold text-[#0B1F3A] dark:text-white tabular-nums">
                    +{formatPrice(addOnsTotal)}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Total amount</span>
              <span className="text-2xl font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                {formatPrice(grandTotal)}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to flights</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
