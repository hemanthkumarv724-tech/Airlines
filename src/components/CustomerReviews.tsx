import React from 'react';
import { Star, ShieldCheck, Sparkles, Quote, Award } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/mockData';

export const CustomerReviews: React.FC = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>5-Star Aviation Excellence</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white uppercase italic">
          What Our Royal Guests Say
        </h2>
        <p className="text-sm text-slate-300 mt-2">
          Discover why discerning travelers and SkyMiles members rate SkyWings as India’s premier luxury international carrier.
        </p>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {CUSTOMER_REVIEWS.map((review) => (
          <div
            key={review.id}
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-6 shadow-2xl flex flex-col justify-between hover:border-amber-400/50 transition-all duration-300 relative group"
          >
            {/* Top Stars & Class */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex space-x-1">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg bg-white/10 text-amber-300 border border-white/15">
                  {review.cabinClass === 'firstClass' ? 'First Class' : review.cabinClass === 'business' ? 'Business' : review.cabinClass === 'premiumEconomy' ? 'Prem. Economy' : 'Economy'}
                </span>
              </div>

              <h4 className="font-bold text-white text-sm mb-2 group-hover:text-amber-300 transition-colors">
                "{review.reviewTitle}"
              </h4>

              <p className="text-xs text-slate-300 leading-relaxed italic mb-4">
                "{review.comment}"
              </p>
            </div>

            {/* User Details */}
            <div className="pt-4 border-t border-white/10 flex items-center space-x-3">
              <img
                src={review.userAvatar}
                alt={review.userName}
                className="w-10 h-10 rounded-full object-cover border border-amber-400"
              />
              <div className="overflow-hidden">
                <div className="flex items-center space-x-1">
                  <span className="font-bold text-white text-xs truncate">{review.userName}</span>
                  {review.verified && (
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {review.flightRoute}
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

    </section>
  );
};
