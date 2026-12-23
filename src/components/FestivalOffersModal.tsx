import React, { useState, useEffect } from 'react';
import { Tag, Copy, Check, Calendar, ArrowRight } from 'lucide-react';
import { storage } from '../services/storage';
import { Offer } from '../types';

interface FestivalOffersModalProps {
  onApplyOfferCode?: (code: string) => void;
  limit?: number;
  onViewAll?: () => void;
}

export const FestivalOffersModal: React.FC<FestivalOffersModalProps> = ({
  onApplyOfferCode,
  limit,
  onViewAll,
}) => {
  const [offers, setOffers] = useState<Offer[]>(() => storage.getOffers());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/offers')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.offers) && data.offers.length > 0) {
          setOffers(data.offers);
        }
      })
      .catch(() => {});
  }, []);

  const visibleOffers = limit ? offers.slice(0, limit) : offers;

  const handleUseOffer = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    if (onApplyOfferCode) {
      onApplyOfferCode(code);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {!limit ? (
        <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">Seasonal &amp; Festival Fares</p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">Festival Offers &amp; Promo Codes</h2>
          <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
            Apply any eligible festival coupon during checkout for instant INR discounts. All promo codes are validated against
            minimum booking value and expiry date on the server.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
              Festival Offers
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white tracking-tight mt-0.5">
              Seasonal flight discounts
            </h2>
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-[#0284C7] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View all {offers.length} offers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleOffers.map((offer) => (
          <div key={offer.id} className="sw-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                  {offer.festivalName || offer.title}
                </span>
                <span className="text-lg font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                  {offer.discountPercent}% OFF
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white leading-snug">{offer.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{offer.description}</p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Valid till {offer.validTill}
                </span>
                <span className="tabular-nums">Max ₹{offer.maxDiscount.toLocaleString('en-IN')}</span>
              </div>
              {offer.minBookingValue ? (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Min booking: ₹{offer.minBookingValue.toLocaleString('en-IN')}
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-dashed border-[#0284C7] font-mono font-bold text-xs text-[#0B1F3A] dark:text-sky-300 truncate flex items-center gap-1">
                  <Tag className="w-3 h-3 shrink-0" />
                  {offer.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleUseOffer(offer.code)}
                  className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedCode === offer.code ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
