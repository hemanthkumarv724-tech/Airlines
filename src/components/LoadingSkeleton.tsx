import React from 'react';

export const PageSkeleton: React.FC<{ label?: string }> = ({ label = 'Loading view...' }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5 animate-pulse" aria-busy="true" aria-label={label}>
    <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="h-52 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-52 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-52 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
    <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
  </div>
);

export const CardGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse" aria-busy="true">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <div className="h-44 bg-slate-200 dark:bg-slate-800" />
        <div className="p-5 space-y-3">
          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="pt-3 flex justify-between items-center">
            <div className="h-6 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const MapSkeleton: React.FC = () => (
  <div className="sw-card rounded-2xl overflow-hidden animate-pulse" aria-busy="true" aria-label="Loading map">
    <div className="h-14 bg-slate-200 dark:bg-slate-800" />
    <div className="h-80 sm:h-96 bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-xs text-slate-400">
      Loading interactive map...
    </div>
  </div>
);
