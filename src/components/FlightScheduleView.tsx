import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { storage } from '../services/storage';

interface FlightScheduleViewProps {
  onSelectRoute: (origin: string, dest: string) => void;
}

export const FlightScheduleView: React.FC<FlightScheduleViewProps> = ({ onSelectRoute }) => {
  const flights = storage.getFlights();
  const airports = storage.getAirports();
  const [filterCity, setFilterCity] = useState('ALL');
  const [scheduleType, setScheduleType] = useState<'departures' | 'arrivals'>('departures');

  const filteredFlights = flights.filter((f) => {
    if (filterCity === 'ALL') return true;
    return scheduleType === 'departures' ? f.departureAirport === filterCity : f.arrivalAirport === filterCity;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Demo Schedule Timetable</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">Flight Schedules</h2>
          <p className="text-xs sm:text-sm text-sky-100/80 mt-1">
            Browse scheduled departures and arrivals across SkyWings Global hubs.
          </p>
        </div>

        <div className="flex bg-white/10 p-1 rounded-xl">
          {(['departures', 'arrivals'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setScheduleType(type)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                scheduleType === type ? 'bg-[#0284C7] text-white' : 'text-sky-100 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCity('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            filterCity === 'ALL'
              ? 'bg-[#0284C7] text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          All Airports
        </button>
        {airports.slice(0, 14).map((apt) => (
          <button
            key={apt.code}
            type="button"
            onClick={() => setFilterCity(apt.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filterCity === apt.code
                ? 'bg-[#0284C7] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {apt.city} ({apt.code})
          </button>
        ))}
      </div>

      <div className="sw-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
              <th className="py-3 px-4">Flight</th>
              <th className="py-3 px-4">Origin</th>
              <th className="py-3 px-4">Destination</th>
              <th className="py-3 px-4">Dep</th>
              <th className="py-3 px-4">Arr</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredFlights.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/60">
                <td className="py-3.5 px-4 font-mono font-bold text-[#0B1F3A] dark:text-sky-300">{f.flightNumber}</td>
                <td className="py-3.5 px-4 font-semibold text-[#0B1F3A] dark:text-white">{f.departureAirport}</td>
                <td className="py-3.5 px-4 font-semibold text-[#0B1F3A] dark:text-white">{f.arrivalAirport}</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-200">{f.departureTime}</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-200">{f.arrivalTime}</td>
                <td className="py-3.5 px-4 tabular-nums text-slate-500 dark:text-slate-400">{f.duration}</td>
                <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium">{f.status}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectRoute(f.departureAirport, f.arrivalAirport)}
                    className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold cursor-pointer"
                  >
                    Search
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
