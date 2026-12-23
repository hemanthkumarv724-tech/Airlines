import { AIRPORTS, DESTINATIONS, INITIAL_COMPANY_PROFILE, INITIAL_FLIGHTS, INITIAL_USER, OFFERS } from '../data/mockData';
import { Airport, Booking, CompanyProfile, Destination, Flight, FlightStatus, Offer, Passenger, UserProfile } from '../types';

const STORAGE_KEYS = {
  USER: 'skywings_user_v1',
  FLIGHTS: 'skywings_flights_v1',
  BOOKINGS: 'skywings_bookings_v1',
  OFFERS: 'skywings_offers_v1',
  AIRPORTS: 'skywings_airports_v1',
  DESTINATIONS: 'skywings_destinations_v1',
  COMPANY_PROFILE: 'skywings_company_profile_v1',
};

// Seed initial bookings
const SEED_BOOKINGS: Booking[] = [
  {
    id: 'bk-1001',
    bookingRef: 'SW-DEL9821',
    userId: 'usr-guest-01',
    flightId: 'SW-101',
    flight: INITIAL_FLIGHTS[0],
    departureDate: '2026-08-25',
    tripType: 'one-way',
    selectedClass: 'business',
    passengers: [
      {
        id: 'p-1',
        title: 'Mr',
        firstName: 'Aryan',
        lastName: 'Sharma',
        type: 'adult',
        email: 'hemanthkumarv724@gmail.com',
        phone: '+91 98765 43210',
        dateOfBirth: '1995-06-15',
        gender: 'male',
        nationality: 'Indian',
        passportNumber: 'Z8920194',
        frequentFlyerNo: 'SW-GOLD-84920',
        mealPreference: 'Hindu Non-Vegetarian',
        specialAssistance: 'None',
        seatNumber: '3A'
      }
    ],
    addOns: {
      extraBaggageKg: 0,
      travelInsurance: true,
      loungeAccess: true,
      priorityBoarding: true,
      wifiPass: true,
      carbonOffset: true
    },
    baseFare: 9999,
    taxes: 1200,
    addOnsTotal: 799,
    discountTotal: 2500,
    totalAmount: 9498,
    promoCode: 'INDEPENDENCE25',
    paymentMethod: 'UPI (Google Pay)',
    paymentStatus: 'paid',
    transactionId: 'TXN_9872140921',
    bookingDate: '2026-08-18',
    status: 'confirmed',
    checkInStatus: true,
    boardingPassIssued: true,
    gate: 'G14',
    terminal: 'T3'
  }
];

class SkyWingsStorage {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(INITIAL_USER));
    }
    if (!localStorage.getItem(STORAGE_KEYS.FLIGHTS)) {
      localStorage.setItem(STORAGE_KEYS.FLIGHTS, JSON.stringify(INITIAL_FLIGHTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(SEED_BOOKINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.OFFERS)) {
      localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(OFFERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.AIRPORTS)) {
      localStorage.setItem(STORAGE_KEYS.AIRPORTS, JSON.stringify(AIRPORTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.DESTINATIONS)) {
      localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(DESTINATIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.COMPANY_PROFILE)) {
      localStorage.setItem(STORAGE_KEYS.COMPANY_PROFILE, JSON.stringify(INITIAL_COMPANY_PROFILE));
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  // --- Users & Auth ---
  public getUser(): UserProfile {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) return INITIAL_USER;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_USER;
    }
  }

  public updateUser(user: Partial<UserProfile>): UserProfile {
    const current = this.getUser();
    const updated = { ...current, ...user };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    this.notify();
    return updated;
  }

  public addSavedPassenger(passenger: Passenger): UserProfile {
    const user = this.getUser();
    const exists = user.savedPassengers.findIndex(p => p.id === passenger.id);
    let updatedPassengers = [...user.savedPassengers];
    if (exists >= 0) {
      updatedPassengers[exists] = passenger;
    } else {
      updatedPassengers.push(passenger);
    }
    return this.updateUser({ savedPassengers: updatedPassengers });
  }

  // --- Flights ---
  public getFlights(): Flight[] {
    const raw = localStorage.getItem(STORAGE_KEYS.FLIGHTS);
    if (!raw) return INITIAL_FLIGHTS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_FLIGHTS;
    }
  }

  public getFlightById(id: string): Flight | undefined {
    return this.getFlights().find(f => f.id === id || f.flightNumber === id);
  }

  public addFlight(flight: Flight): void {
    const flights = this.getFlights();
    flights.push(flight);
    localStorage.setItem(STORAGE_KEYS.FLIGHTS, JSON.stringify(flights));
    this.notify();
  }

  public updateFlight(id: string, updates: Partial<Flight>): void {
    const flights = this.getFlights().map(f => (f.id === id ? { ...f, ...updates } : f));
    localStorage.setItem(STORAGE_KEYS.FLIGHTS, JSON.stringify(flights));
    this.notify();
  }

  public updateFlightStatus(flightId: string, status: FlightStatus): void {
    this.updateFlight(flightId, { status });
  }

  public deleteFlight(id: string): void {
    const flights = this.getFlights().filter(f => f.id !== id);
    localStorage.setItem(STORAGE_KEYS.FLIGHTS, JSON.stringify(flights));
    this.notify();
  }

  // --- Bookings ---
  public getBookings(userId?: string): Booking[] {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    let list = SEED_BOOKINGS;
    if (raw) {
      try {
        list = JSON.parse(raw);
      } catch {
        list = SEED_BOOKINGS;
      }
    }
    if (userId) {
      return list.filter(b => !b.userId || b.userId === userId || b.userId === 'usr-guest-01');
    }
    return list;
  }

  public getBookingByRef(pnr: string): Booking | undefined {
    return this.getBookings().find(b => b.bookingRef.toUpperCase() === pnr.toUpperCase());
  }

  public createBooking(booking: Booking): Booking {
    const bookings = this.getBookings();
    bookings.unshift(booking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    // Award SkyMiles
    const earnedMiles = Math.round(booking.totalAmount * 0.1);
    const user = this.getUser();
    this.updateUser({
      skyMilesBalance: user.skyMilesBalance + earnedMiles
    });

    this.notify();
    return booking;
  }

  public cancelBooking(bookingId: string, refundAmount?: number): { success: boolean; refundAmount: number } {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId || b.bookingRef === bookingId);
    if (index === -1) return { success: false, refundAmount: 0 };

    const booking = bookings[index];
    const refund = refundAmount ?? Math.max(0, booking.totalAmount - 2500);

    bookings[index] = {
      ...booking,
      status: 'cancelled',
      paymentStatus: 'refunded',
      refundAmount: refund,
      refundReason: 'Customer initiated cancellation',
      refundRequestDate: new Date().toISOString().split('T')[0]
    };

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return { success: true, refundAmount: refund };
  }

  public updateBookingCheckIn(bookingId: string, checkInStatus: boolean): boolean {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId || b.bookingRef === bookingId);
    if (index === -1) return false;

    bookings[index] = {
      ...bookings[index],
      status: 'checked-in',
      checkInStatus,
      boardingPassIssued: checkInStatus
    };
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return true;
  }

  // --- Offers ---
  public getOffers(): Offer[] {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFERS);
    if (!raw) return OFFERS;
    try {
      return JSON.parse(raw);
    } catch {
      return OFFERS;
    }
  }

  public getOfferByCode(code: string): Offer | undefined {
    return this.getOffers().find(o => o.code.toUpperCase() === code.trim().toUpperCase());
  }

  public saveOffer(offer: Offer): void {
    const offers = this.getOffers();
    const idx = offers.findIndex(o => o.code === offer.code);
    if (idx >= 0) {
      offers[idx] = offer;
    } else {
      offers.unshift(offer);
    }
    localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers));
    this.notify();
  }

  public deleteOffer(code: string): void {
    const offers = this.getOffers().filter(o => o.code !== code && o.id !== code);
    localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers));
    this.notify();
  }

  // --- Airports ---
  public getAirports(): Airport[] {
    const raw = localStorage.getItem(STORAGE_KEYS.AIRPORTS);
    if (!raw) return AIRPORTS;
    try {
      return JSON.parse(raw);
    } catch {
      return AIRPORTS;
    }
  }

  // --- Destinations ---
  public getDestinations(): Destination[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DESTINATIONS);
    if (!raw) return DESTINATIONS;
    try {
      return JSON.parse(raw);
    } catch {
      return DESTINATIONS;
    }
  }

  // --- Company Profile (Founder & Leadership) ---
  public getCompanyProfile(): CompanyProfile {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPANY_PROFILE);
    if (!raw) return INITIAL_COMPANY_PROFILE;
    try {
      const parsed = JSON.parse(raw);
      return { ...INITIAL_COMPANY_PROFILE, ...parsed };
    } catch {
      return INITIAL_COMPANY_PROFILE;
    }
  }

  public updateCompanyProfile(updates: Partial<CompanyProfile>): CompanyProfile {
    const current = this.getCompanyProfile();
    const updated: CompanyProfile = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.COMPANY_PROFILE, JSON.stringify(updated));
    this.notify();
    return updated;
  }
}

export const storage = new SkyWingsStorage();

