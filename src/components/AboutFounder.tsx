import React, { useState, useEffect } from 'react';
import { Plane, Globe, Building, Target, Eye, Compass, ShieldCheck } from 'lucide-react';
import { storage } from '../services/storage';
import { CompanyProfile } from '../types';
import { useAuth } from '../context/AuthContext';

interface AboutFounderProps {
  onBookFlight?: () => void;
  onExploreAirports?: () => void;
  onOpenAdmin?: () => void;
}

export const AboutFounder: React.FC<AboutFounderProps> = ({
  onBookFlight,
  onExploreAirports,
  onOpenAdmin,
}) => {
  const { isAdmin } = useAuth();
  const [profile, setProfile] = useState<CompanyProfile>(() => storage.getCompanyProfile());

  useEffect(() => {
    const unsubscribe = storage.subscribe(() => setProfile(storage.getCompanyProfile()));
    fetch('/api/company/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data?.founder_name) setProfile(data);
      })
      .catch(() => {});
    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-8 sm:p-10 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
            About {profile.company_name} &amp; Leadership
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {profile.founder_name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-sky-100">
            <span className="font-bold text-white">Founder &amp; CEO</span>
            <span>•</span>
            <span>{profile.company_name}</span>
            <span>•</span>
            <span className="font-mono text-sky-300">{profile.short_name}</span>
          </div>
          <p className="text-sm text-sky-100/85 max-w-2xl leading-relaxed">
            Founded and led by <strong className="text-white">{profile.founder_name}</strong>, {profile.company_name} is designed
            as a modern digital aviation platform connecting travelers with domestic, regional, and international flight options.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {onBookFlight && (
              <button
                type="button"
                onClick={onBookFlight}
                className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Plane className="w-4 h-4" />
                <span>Search Flights</span>
              </button>
            )}
            {onExploreAirports && (
              <button
                type="button"
                onClick={onExploreAirports}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>View Airport Directory</span>
              </button>
            )}
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2.5 rounded-xl border border-white/25 text-sky-100 text-xs font-semibold cursor-pointer"
              >
                Edit in Admin
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <div className="w-full max-w-xs rounded-2xl bg-white/10 border border-white/15 p-6 text-center space-y-3">
            <div className="mx-auto w-24 h-24 rounded-2xl bg-[#0284C7] flex items-center justify-center overflow-hidden">
              {profile.founder_photo_url ? (
                <img
                  src={profile.founder_photo_url}
                  alt={profile.founder_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold tracking-wider text-white">VHK</span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-base text-white">{profile.founder_name}</h3>
              <p className="text-xs text-sky-200 mt-0.5">Founder &amp; CEO</p>
            </div>
            <div className="text-[11px] text-sky-100/80 flex items-center justify-center gap-1.5 pt-2 border-t border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
              <span>Official Company Record</span>
            </div>
          </div>
        </div>
      </div>

      {/* Company Overview */}
      <div className="sw-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Building className="w-5 h-5 text-[#0284C7]" />
          <h2 className="text-xl font-bold text-[#0B1F3A] dark:text-white">Company Information</h2>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profile.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block uppercase text-[10px] font-semibold">Founder</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white mt-1 block">{profile.founder_name}</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block uppercase text-[10px] font-semibold">CEO</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white mt-1 block">{profile.ceo_name}</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block uppercase text-[10px] font-semibold">Company</span>
            <span className="font-bold text-[#0B1F3A] dark:text-white mt-1 block">{profile.company_name}</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block uppercase text-[10px] font-semibold">Display Name</span>
            <span className="font-bold text-[#0284C7] dark:text-sky-400 mt-1 block">{profile.short_name}</span>
          </div>
        </div>
      </div>

      {/* Mission, Vision, Purpose */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="sw-card rounded-2xl p-6 space-y-2">
          <Target className="w-5 h-5 text-[#0284C7]" />
          <h3 className="font-bold text-[#0B1F3A] dark:text-white text-base">Our Mission</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{profile.mission}</p>
        </div>
        <div className="sw-card rounded-2xl p-6 space-y-2">
          <Eye className="w-5 h-5 text-[#0284C7]" />
          <h3 className="font-bold text-[#0B1F3A] dark:text-white text-base">Our Vision</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{profile.vision}</p>
        </div>
        <div className="sw-card rounded-2xl p-6 space-y-2">
          <Compass className="w-5 h-5 text-[#0284C7]" />
          <h3 className="font-bold text-[#0B1F3A] dark:text-white text-base">Platform Purpose</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {profile.platform_purpose ||
              'Connecting regional stations and international destinations with clear INR pricing and modern booking workflows.'}
          </p>
        </div>
      </div>

      {profile.leadership_statement && (
        <div className="sw-card rounded-2xl p-6 sm:p-8 space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
            Leadership Statement
          </h3>
          <p className="text-sm sm:text-base text-[#0B1F3A] dark:text-slate-100 leading-relaxed">
            &ldquo;{profile.leadership_statement}&rdquo;
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
            — {profile.founder_name}, Founder &amp; CEO, {profile.company_name}
          </p>
        </div>
      )}
    </div>
  );
};
