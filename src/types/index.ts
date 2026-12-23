export type CabinClass = 'economy' | 'premiumEconomy' | 'business' | 'firstClass';
export type TripType = 'one-way' | 'round-trip' | 'multi-city';
export type FlightStatus = 'Scheduled' | 'On-Time' | 'Boarding' | 'Departed' | 'In-Air' | 'Delayed' | 'Landed' | 'Cancelled';
export type PaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed';
export type BookingStatus = 'confirmed' | 'checked-in' | 'cancelled' | 'refund-requested' | 'completed';
export type LoyaltyTier = 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
export type AirportType = 'international' | 'domestic' | 'regional';

export interface Airport {
  code: string;           // IATA code e.g. DEL, TIR, DXB
  icaoCode: string;       // ICAO code e.g. VIDP, VOTP, OMDB
  city: string;
  state?: string;         // State/Province e.g. Andhra Pradesh, Maharashtra
  name: string;
  country: string;
  countryCode: string;    // e.g. IN, AE, GB, US, SG
  terminal: string;
  terminalsList?: string[];
  lat: number;
  lng: number;
  timezone: string;
  airportType: AirportType;
  status: 'active' | 'inactive';
  elevationFt?: number;
  image: string;
  weather?: {
    temp: number;
    condition: string;
    humidity: number;
    windKmh: number;
  };
}

export interface FlightPrice {
  economy: number;
  premiumEconomy: number;
  business: number;
  firstClass: number;
}

export interface FlightSegment {
  segmentNumber: number;
  flightNumber: string;
  aircraft: string;
  originAirport: string;
  destinationAirport: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  durationMinutes: number;
  distanceKm: number;
  terminal?: string;
  gate?: string;
  layoverAfterMinutes?: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  airlineName: string;
  airlineCode: string;
  aircraft: string;
  departureAirport: string; // airport code e.g. DEL, TIR
  arrivalAirport: string;   // airport code e.g. BOM, DXB
  departureTime: string;    // e.g. "06:30"
  arrivalTime: string;      // e.g. "08:45"
  duration: string;         // e.g. "2h 15m" or "6h 40m"
  durationMinutes: number;
  distanceKm: number;
  stops: number;            // 0 = Direct, 1 = 1 Stop, 2 = 2 Stops
  stopAirport?: string;     // e.g. "HYD"
  viaAirports?: string[];   // e.g. ["HYD", "DEL"]
  segments?: FlightSegment[];
  layoverDuration?: string; // e.g. "2h 20m"
  flyingTimeMinutes?: number;
  layoverTimeMinutes?: number;
  isInternational?: boolean;
  passportRequired?: boolean;
  visaNotice?: string;
  status: FlightStatus;
  prices: FlightPrice;
  availableSeats: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  terminal: string;
  gate: string;
  baggageCarousel?: string;
  daysOfOperation: number[]; // 0=Sun, 1=Mon...
  featured?: boolean;
}

export interface Seat {
  id: string;
  number: string;
  row: number;
  col: string; // 'A', 'B', 'C', 'D', 'E', 'F'
  classType: CabinClass;
  priceDelta: number;
  isWindow: boolean;
  isAisle: boolean;
  isMiddle: boolean;
  isExtraLegroom: boolean;
  isExitRow: boolean;
  isBooked: boolean;
  isBlocked?: boolean;
  assignedPassengerId?: string;
}

export interface Passenger {
  id: string;
  title: 'Mr' | 'Mrs' | 'Ms' | 'Dr' | 'Master';
  firstName: string;
  lastName: string;
  type: 'adult' | 'child' | 'infant';
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  nationality?: string;
  passportNumber?: string;
  frequentFlyerNo?: string;
  mealPreference?: string;
  specialAssistance?: string;
  seatId?: string;
  seatNumber?: string;
}

export interface AddOnServices {
  extraBaggageKg: number; // 0, 5, 10, 15, 20
  travelInsurance: boolean;
  loungeAccess: boolean;
  priorityBoarding: boolean;
  wifiPass: boolean;
  carbonOffset: boolean;
}

export interface Booking {
  id: string;
  bookingRef: string; // PNR e.g. "SW-98214A"
  userId?: string;
  flightId: string;
  flight: Flight;
  returnFlightId?: string;
  returnFlight?: Flight;
  departureDate: string;
  returnDate?: string;
  tripType: TripType;
  selectedClass: CabinClass;
  passengers: Passenger[];
  addOns: AddOnServices;
  baseFare: number;
  taxes: number;
  addOnsTotal: number;
  discountTotal: number;
  totalAmount: number;
  promoCode?: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  transactionId: string;
  bookingDate: string;
  status: BookingStatus;
  checkInStatus?: boolean;
  boardingPassIssued?: boolean;
  refundAmount?: number;
  refundReason?: string;
  refundRequestDate?: string;
  gate?: string;
  terminal?: string;
}

export interface Offer {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minBookingValue?: number;
  validTill: string;
  targetTimestamp?: number;
  category?: 'festival' | 'seasonal' | 'domestic' | 'international' | 'bank';
  badge: string;
  image?: string;
  terms?: string[];
  festivalName?: string;
  accentColor?: string;
}

export type FestivalOffer = Offer;

export interface Destination {
  id: string;
  city?: string;
  name?: string;
  code?: string;
  airportCode?: string;
  country: string;
  tagline?: string;
  description: string;
  startingPrice: number;
  image?: string;
  imageUrl?: string;
  highlights?: string[];
  popularAttractions?: string[];
  weatherTemp?: string;
  weatherCondition?: string;
  bestTimeToVisit?: string;
  category?: 'domestic' | 'international' | 'beach' | 'heritage' | 'metropolis';
}

export interface CustomerReview {
  id: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  rating: number;
  date: string;
  flightRoute: string;
  cabinClass: CabinClass;
  reviewTitle: string;
  comment: string;
  verified: boolean;
}

export interface TravelGuide {
  id: string;
  destination: string;
  title: string;
  snippet: string;
  readTime: string;
  imageUrl: string;
  tags: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  skyMilesNumber: string;
  skyMilesTier: LoyaltyTier;
  skyMilesBalance: number;
  savedPassengers: Passenger[];
  favoriteDestinations: string[];
  savedAirports?: string[];
  preferredClass?: CabinClass;
  createdAt: string;
  role: 'user' | 'admin';
  preferredLanguage?: string;
}

export interface MultiCityLeg {
  id: string;
  origin: string;
  destination: string;
  departureDate: string;
}

export interface SearchQuery {
  tripType: TripType;
  origin: string;
  destination: string;
  destinationCodes?: string[];
  destinationCityLabel?: string;
  departureDate: string;
  returnDate?: string;
  multiCitySegments?: MultiCityLeg[];
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabinClass: CabinClass;
  directFlightsOnly?: boolean;
  maxStops?: number; // 0=direct, 1=1 stop, 2=2 stops, undefined=any
  preferredVia?: string; // e.g. "HYD"
  budgetMaxInr?: number; // e.g. 25000
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night' | 'any';
}

export interface AiRecommendationResult {
  category: 'best_value' | 'cheapest' | 'fastest' | 'comfort';
  categoryTitle: string;
  flight: Flight;
  priceInr: number;
  reason: string;
  tag: string;
}

export interface CompanyProfile {
  id: string;
  company_name: string;
  founder_name: string;
  ceo_name: string;
  short_name: string;
  platform_title?: string;
  description: string;
  mission: string;
  vision: string;
  leadership_statement?: string;
  platform_purpose?: string;
  founder_photo_url?: string;
  created_at: string;
  updated_at: string;
}

