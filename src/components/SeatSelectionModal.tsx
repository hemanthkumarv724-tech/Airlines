import React, { useState, useMemo } from 'react';
import { X, Plane, User, ArrowRight } from 'lucide-react';
import { CabinClass, Flight, Passenger, Seat } from '../types';
import { generateCabinSeats } from '../data/mockData';

interface SeatSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  flight: Flight;
  selectedClass: CabinClass;
  passengers: Passenger[];
  onConfirmSeats: (seatAssignments: { passengerId: string; seatNumber: string; priceDelta: number }[]) => void;
}

export const SeatSelectionModal: React.FC<SeatSelectionModalProps> = ({
  isOpen,
  onClose,
  flight,
  selectedClass,
  passengers,
  onConfirmSeats,
}) => {
  const [activePassengerIndex, setActivePassengerIndex] = useState(0);
  const [seatWarning, setSeatWarning] = useState<string | null>(null);

  const cabinSeats = useMemo(() => generateCabinSeats(flight.id, flight.aircraft), [flight.id, flight.aircraft]);

  const [selectedSeats, setSelectedSeats] = useState<Record<string, { seatNumber: string; priceDelta: number }>>(() => {
    const initial: Record<string, { seatNumber: string; priceDelta: number }> = {};
    passengers.forEach((p, idx) => {
      if (p.seatNumber) {
        initial[p.id] = { seatNumber: p.seatNumber, priceDelta: 0 };
      } else {
        const defaultSeat =
          selectedClass === 'firstClass'
            ? `1${['A', 'D', 'G', 'K'][idx % 4]}`
            : selectedClass === 'business'
            ? `3${['A', 'C', 'D', 'F'][idx % 4]}`
            : `14${['A', 'B', 'C', 'D', 'E', 'F'][idx % 6]}`;
        initial[p.id] = { seatNumber: defaultSeat, priceDelta: 0 };
      }
    });
    return initial;
  });

  const rowsMap = useMemo(() => {
    const map = new Map<number, Seat[]>();
    cabinSeats.forEach((seat) => {
      if (!map.has(seat.row)) map.set(seat.row, []);
      map.get(seat.row)!.push(seat);
    });
    return map;
  }, [cabinSeats]);

  if (!isOpen) return null;

  const currentPassenger = passengers[activePassengerIndex] || passengers[0];
  const rows = Array.from(rowsMap.entries());

  const handleSeatClick = (seat: Seat) => {
    if (seat.isBooked) return;
    const conflict = (Object.entries(selectedSeats) as [string, { seatNumber: string; priceDelta: number }][]).find(
      ([pId, val]) => val.seatNumber === seat.number && pId !== currentPassenger.id
    );
    if (conflict) {
      setSeatWarning(`Seat ${seat.number} is already selected for another passenger in your booking.`);
      return;
    }
    setSeatWarning(null);
    setSelectedSeats((prev) => ({
      ...prev,
      [currentPassenger.id]: { seatNumber: seat.number, priceDelta: seat.priceDelta },
    }));
    if (activePassengerIndex < passengers.length - 1) {
      setActivePassengerIndex(activePassengerIndex + 1);
    }
  };

  const handleSave = () => {
    const assignments = passengers.map((p) => ({
      passengerId: p.id,
      seatNumber: selectedSeats[p.id]?.seatNumber || '14A',
      priceDelta: selectedSeats[p.id]?.priceDelta || 0,
    }));
    onConfirmSeats(assignments);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-[#0B1F3A] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#0284C7]">
              <Plane className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Select Seats • {flight.aircraft}</h3>
              <p className="text-xs text-sky-200">
                {flight.flightNumber} • {flight.departureAirport} → {flight.arrivalAirport}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">Passenger:</span>
          {passengers.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePassengerIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                activePassengerIndex === idx
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{p.firstName || `Pax ${idx + 1}`}</span>
              <span className="font-mono text-[10px] opacity-80">{selectedSeats[p.id]?.seatNumber}</span>
            </button>
          ))}
        </div>

        {seatWarning && (
          <div className="mx-6 mt-3 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs">
            {seatWarning}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 flex justify-center bg-slate-100 dark:bg-slate-950">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-6 border border-slate-200 dark:border-slate-800 max-w-md w-full space-y-2.5">
            <div className="text-center text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800">
              Front of aircraft
            </div>
            {rows.map(([rowNum, rowSeats]) => (
              <div key={rowNum} className="flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  {rowSeats
                    .filter((s) => ['A', 'B', 'C'].includes(s.col))
                    .map((seat) => {
                      const isMine = selectedSeats[currentPassenger.id]?.seatNumber === seat.number;
                      const isOther = (Object.entries(selectedSeats) as [string, { seatNumber: string; priceDelta: number }][]).some(
                        ([pId, v]) => v.seatNumber === seat.number && pId !== currentPassenger.id
                      );
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          disabled={seat.isBooked}
                          onClick={() => handleSeatClick(seat)}
                          className={`w-9 h-9 rounded-lg text-[11px] font-mono font-bold transition-colors ${
                            seat.isBooked
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                              : isMine
                              ? 'bg-[#0284C7] text-white'
                              : isOther
                              ? 'bg-[#0B1F3A] text-white dark:bg-sky-300 dark:text-[#0B1F3A]'
                              : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 hover:border-[#0284C7] cursor-pointer'
                          }`}
                        >
                          {seat.number}
                        </button>
                      );
                    })}
                </div>
                <span className="text-[11px] font-mono text-slate-400 w-5 text-center">{rowNum}</span>
                <div className="flex gap-1">
                  {rowSeats
                    .filter((s) => ['D', 'E', 'F', 'G', 'K'].includes(s.col))
                    .map((seat) => {
                      const isMine = selectedSeats[currentPassenger.id]?.seatNumber === seat.number;
                      const isOther = (Object.entries(selectedSeats) as [string, { seatNumber: string; priceDelta: number }][]).some(
                        ([pId, v]) => v.seatNumber === seat.number && pId !== currentPassenger.id
                      );
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          disabled={seat.isBooked}
                          onClick={() => handleSeatClick(seat)}
                          className={`w-9 h-9 rounded-lg text-[11px] font-mono font-bold transition-colors ${
                            seat.isBooked
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                              : isMine
                              ? 'bg-[#0284C7] text-white'
                              : isOther
                              ? 'bg-[#0B1F3A] text-white dark:bg-sky-300 dark:text-[#0B1F3A]'
                              : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-200 hover:border-[#0284C7] cursor-pointer'
                          }`}
                        >
                          {seat.number}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Confirm Seats</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
