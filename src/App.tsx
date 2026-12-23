import React, { useState, useEffect, Component, ErrorInfo, ReactNode, Suspense, lazy, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection, RoutePreviewSummary } from './components/HeroSection';
import { FlightSearchBar } from './components/FlightSearchBar';
import { DestinationInfoPanel } from './components/DestinationInfoPanel';
import { CabinClassSelector } from './components/CabinClassSelector';
import { SeatSelectionModal } from './components/SeatSelectionModal';
import { AiConciergeChat } from './components/AiConciergeChat';
import { AuthModal } from './components/AuthModal';
import { PageSkeleton, MapSkeleton } from './components/LoadingSkeleton';
import { storage } from './services/storage';
import { AIRPORTS } from './data/mockData';
import { AddOnServices, Booking, CabinClass, CompanyProfile, Flight, Passenger, SearchQuery } from './types';
import {
  Plane,
  ShieldCheck,
  QrCode,
  MapPin,
  Bot,
  ChevronRight,
  Building,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

// Code-split secondary & heavy views so the initial homepage bundle loads fast
const FlightListings = lazy(() =>
  import('./components/FlightListings').then((m) => ({ default: m.FlightListings }))
);
const PassengerDetailsForm = lazy(() =>
  import('./components/PassengerDetailsForm').then((m) => ({ default: m.PassengerDetailsForm }))
);
const PaymentGateway = lazy(() =>
  import('./components/PaymentGateway').then((m) => ({ default: m.PaymentGateway }))
);
const TicketConfirmation = lazy(() =>
  import('./components/TicketConfirmation').then((m) => ({ default: m.TicketConfirmation }))
);
const UserDashboard = lazy(() =>
  import('./components/UserDashboard').then((m) => ({ default: m.UserDashboard }))
);
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const FlightScheduleView = lazy(() =>
  import('./components/FlightScheduleView').then((m) => ({ default: m.FlightScheduleView }))
);
const DestinationsExplorer = lazy(() =>
  import('./components/DestinationsExplorer').then((m) => ({ default: m.DestinationsExplorer }))
);
const AirportsExplorer = lazy(() =>
  import('./components/AirportsExplorer').then((m) => ({ default: m.AirportsExplorer }))
);
const FestivalOffersModal = lazy(() =>
  import('./components/FestivalOffersModal').then((m) => ({ default: m.FestivalOffersModal }))
);
const InteractiveRouteMap = lazy(() =>
  import('./components/InteractiveRouteMap').then((m) => ({ default: m.InteractiveRouteMap }))
);
const TicketVerificationView = lazy(() =>
  import('./components/TicketVerificationView').then((m) => ({ default: m.TicketVerificationView }))
);
const FlightStatusView = lazy(() =>
  import('./components/FlightStatusView').then((m) => ({ default: m.FlightStatusView }))
);
const ContactView = lazy(() =>
  import('./components/ContactView').then((m) => ({ default: m.ContactView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const AiAssistantView = lazy(() =>
  import('./components/AiAssistantView').then((m) => ({ default: m.AiAssistantView }))
);
const AboutFounder = lazy(() =>
  import('./components/AboutFounder').then((m) => ({ default: m.AboutFounder }))
);

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };
  declare props: { children: ReactNode };

  constructor(props: { children: ReactNode }) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SkyWings UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-[#0B1220] text-[#0B1F3A] dark:text-white">
          <div className="max-w-md w-full sw-card rounded-2xl p-8 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
            >
              Reload SkyWings Global
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainAppContent() {
  const [activeTab, setActiveTab] = useState<string>('search');
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() => storage.getCompanyProfile());
  const [totalAirports, setTotalAirports] = useState<number>(AIRPORTS.length);
  const [routeSummary, setRouteSummary] = useState<RoutePreviewSummary | null>(null);

  useEffect(() => {
    const unsubscribe = storage.subscribe(() => {
      setCompanyProfile(storage.getCompanyProfile());
    });
    const controller = new AbortController();
    fetch('/api/airports/stats', { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.totalAirports === 'number' && data.totalAirports > 0) {
          setTotalAirports(data.totalAirports);
        }
      })
      .catch(() => {
        fetch('/api/health', { signal: controller.signal })
          .then((res) => res.json())
          .then((data) => {
            if (typeof data.totalAirports === 'number' && data.totalAirports > 0) {
              setTotalAirports(data.totalAirports);
            }
          })
          .catch(() => {});
      });
    return () => {
      unsubscribe();
      controller.abort();
    };
  }, []);

  // Auto-route #verify?token=... or #verify?pnr=...
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash || '';
      if (h.startsWith('#verify')) {
        setActiveTab('verify');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const [searchQuery, setSearchQuery] = useState<SearchQuery>({
    tripType: 'one-way',
    origin: 'TIR',
    destination: 'DXB',
    departureDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    passengers: { adults: 1, children: 0, infants: 0 },
    cabinClass: 'economy',
    directFlightsOnly: false,
  });

  // Live route summary calculation for the split-screen hero & cabin class strip
  useEffect(() => {
    if (!searchQuery.origin || !searchQuery.destination || searchQuery.origin === searchQuery.destination) {
      setRouteSummary(null);
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({
      from: searchQuery.origin,
      to: searchQuery.destination,
      cabin: searchQuery.cabinClass,
    });
    fetch(`/api/route/calculate?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.origin && data.destination) {
          setRouteSummary(data);
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setRouteSummary(null);
        }
      });
    return () => controller.abort();
  }, [searchQuery.origin, searchQuery.destination, searchQuery.cabinClass]);

  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [selectedClass, setSelectedClass] = useState<CabinClass>('economy');
  const [passengersList, setPassengersList] = useState<Passenger[]>([]);
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnServices>({
    extraBaggageKg: 0,
    travelInsurance: false,
    loungeAccess: false,
    priorityBoarding: false,
    wifiPass: false,
    carbonOffset: false,
  });
  const [activeBooking, setActiveBooking] = useState<(Booking & { qrToken?: string; sandboxMode?: boolean }) | null>(null);
  const [isSeatModalOpen, setIsSeatModalOpen] = useState(false);

  const regionalAirports = AIRPORTS.filter((a) => a.state === 'Andhra Pradesh');

  const handleSearch = useCallback((query: SearchQuery) => {
    setSearchQuery(query);
    setActiveTab('listings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectionChange = useCallback(
    (patch: { origin?: string; destination?: string; cabinClass?: CabinClass }) => {
      setSearchQuery((prev) => ({
        ...prev,
        ...(patch.origin ? { origin: patch.origin } : {}),
        ...(patch.destination ? { destination: patch.destination } : {}),
        ...(patch.cabinClass ? { cabinClass: patch.cabinClass } : {}),
      }));
    },
    []
  );

  const handleSelectFlight = (flight: Flight, cabinCls: CabinClass) => {
    setSelectedFlight(flight);
    setSelectedClass(cabinCls);

    const user = storage.getUser();
    const parts = (user.name || '').trim().split(/\s+/);
    const totalPax = Math.max(1, (searchQuery.passengers.adults || 1) + (searchQuery.passengers.children || 0));
    const initialPax: Passenger[] = [];
    for (let i = 0; i < totalPax; i++) {
      initialPax.push({
        id: `pax-${i + 1}`,
        title: 'Mr',
        firstName: i === 0 ? parts[0] || '' : '',
        lastName: i === 0 ? parts.slice(1).join(' ') || '' : '',
        type: i < (searchQuery.passengers.adults || 1) ? 'adult' : 'child',
        email: i === 0 ? user.email || '' : '',
        phone: i === 0 ? user.phone || '' : '',
        mealPreference: 'Vegetarian Indian',
        seatNumber: `${12 + i}${['A', 'B', 'C', 'D', 'E', 'F'][i % 6]}`,
      });
    }
    setPassengersList(initialPax);
    setActiveTab('passenger-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToPayment = (passengers: Passenger[], addOns: AddOnServices) => {
    setPassengersList(passengers);
    setSelectedAddOns(addOns);
    setActiveTab('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePaymentSuccess = (booking: Booking & { qrToken?: string; sandboxMode?: boolean }) => {
    storage.createBooking(booking);
    setActiveBooking(booking);
    setActiveTab('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRouteMap = (flight: Flight) => {
    setSelectedFlight(flight);
    setActiveTab('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDestinationPreview = (destCode: string) => {
    setSearchQuery((prev) => ({ ...prev, destination: destCode }));
    setActiveTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchToDestination = (destCode: string) => {
    setSearchQuery((prev) => ({ ...prev, origin: prev.origin || 'TIR', destination: destCode }));
    setActiveTab('listings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyWithParam = (tokenOrPnr: string) => {
    window.location.hash = `verify?${tokenOrPnr.startsWith('SW-') ? `pnr=${encodeURIComponent(tokenOrPnr)}` : `token=${encodeURIComponent(tokenOrPnr)}`}`;
    setActiveTab('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--sw-canvas)] text-[var(--sw-ink)] flex flex-col font-sans transition-colors">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1">
        {/* HOME */}
        {activeTab === 'search' && (
          <div>
            <HeroSection
              onExploreDestinations={() => setActiveTab('destinations')}
              onViewOffers={() => setActiveTab('offers')}
              totalAirports={totalAirports}
              originCode={searchQuery.origin}
              destinationCode={searchQuery.destination}
              routeSummary={routeSummary}
              cabinClass={searchQuery.cabinClass}
            />

            <FlightSearchBar
              onSearch={handleSearch}
              initialQuery={searchQuery}
              onSelectionChange={handleSelectionChange}
            />

            {/* Selected Destination Info Panel (with local time, attractions & voluntary language suggestions) */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <DestinationInfoPanel
                airportCode={searchQuery.destination}
                onSearchToDestination={handleSearchToDestination}
                onViewRouteMap={() => setActiveTab('tracker')}
              />
            </section>

            {/* Interactive Cabin Class Selection */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <CabinClassSelector
                selectedClass={searchQuery.cabinClass}
                onSelectClass={(cls) => setSearchQuery((prev) => ({ ...prev, cabinClass: cls }))}
                isDemoData
                routeLabel={
                  routeSummary
                    ? `${routeSummary.origin.city} (${routeSummary.origin.airportCode}) → ${routeSummary.destination.city} (${routeSummary.destination.airportCode})`
                    : undefined
                }
              />
            </section>

            {/* Popular Destinations (6 backend-driven WebP cards) */}
            <Suspense fallback={<PageSkeleton label="Loading destinations..." />}>
              <DestinationsExplorer
                onSelectDestination={handleSelectDestinationPreview}
                onSearchDestination={handleSearchToDestination}
                selectedDestinationCode={searchQuery.destination}
                originCode={searchQuery.origin}
                limit={6}
                onViewAll={() => setActiveTab('destinations')}
              />
            </Suspense>

            {/* Regional Andhra Pradesh Airports */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                    Regional Connectivity
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white tracking-tight mt-0.5">
                    Andhra Pradesh regional airports
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('airports')}
                  className="text-xs font-bold text-[#0284C7] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Full directory ({totalAirports} airports)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {regionalAirports.map((apt) => (
                  <button
                    key={apt.code}
                    type="button"
                    onClick={() => {
                      setSearchQuery((prev) => ({ ...prev, origin: apt.code, destination: 'DXB' }));
                      setActiveTab('listings');
                    }}
                    className="sw-card rounded-xl p-3.5 text-left hover:border-sky-400 dark:hover:border-sky-500 transition-colors cursor-pointer"
                  >
                    <div className="font-mono font-bold text-sm text-[#0284C7] dark:text-sky-400">{apt.code}</div>
                    <div className="font-semibold text-xs text-[#0B1F3A] dark:text-white mt-0.5 truncate">
                      {apt.city}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{apt.icaoCode}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* Festival Offers Preview */}
            <Suspense fallback={<PageSkeleton label="Loading offers..." />}>
              <FestivalOffersModal
                limit={4}
                onViewAll={() => setActiveTab('offers')}
                onApplyOfferCode={() => setActiveTab('search')}
              />
            </Suspense>

            {/* Travel Services */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                  Platform Services
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white tracking-tight mt-0.5">
                  Built for end-to-end flight booking
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    Icon: MapPin,
                    title: 'Route Corridors',
                    desc: 'Inspect direct and connecting great-circle flight paths with segment distances.',
                    action: () => setActiveTab('tracker'),
                    cta: 'View Route Map',
                  },
                  {
                    Icon: QrCode,
                    title: 'PDF Tickets & QR',
                    desc: 'Download real PDF e-tickets embedding scannable verification QR codes.',
                    action: () => setActiveTab('verify'),
                    cta: 'Verify a Ticket',
                  },
                  {
                    Icon: Bot,
                    title: 'AI Flight Assistant',
                    desc: 'Search routes, attractions, languages, and cabin classes in plain English.',
                    action: () => setActiveTab('ai'),
                    cta: 'Open Assistant',
                  },
                  {
                    Icon: ShieldCheck,
                    title: 'Server-Verified Checkout',
                    desc: 'Promo eligibility, payment verification, and booking records handled by the backend.',
                    action: () => setActiveTab('status'),
                    cta: 'Flight Status',
                  },
                ].map(({ Icon, title, desc, action, cta }) => (
                  <div key={title} className="sw-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-[#0284C7] dark:text-sky-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">{title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={action}
                      className="text-xs font-bold text-[#0284C7] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer self-start"
                    >
                      <span>{cta}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* About SkyWings Global Strip */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                    <Building className="w-4 h-4" />
                    <span>About {companyProfile.company_name}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold">
                    Founded &amp; Led by {companyProfile.founder_name}
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-100/80 leading-relaxed">
                    Connecting regional airports across Andhra Pradesh and India with international destinations through
                    transparent INR fares, multi-language support, and modern digital booking tools.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('about')}
                  className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  About Founder &amp; CEO
                </button>
              </div>
            </section>
          </div>
        )}

        {/* FLIGHT LISTINGS */}
        {activeTab === 'listings' && (
          <div>
            <div className="pt-8">
              <FlightSearchBar
                onSearch={handleSearch}
                initialQuery={searchQuery}
                onSelectionChange={handleSelectionChange}
              />
            </div>
            <Suspense fallback={<PageSkeleton label="Loading flights..." />}>
              <FlightListings
                searchQuery={searchQuery}
                onSelectFlight={handleSelectFlight}
                onOpenRouteMap={handleOpenRouteMap}
              />
            </Suspense>
          </div>
        )}

        {/* PASSENGER DETAILS */}
        {activeTab === 'passenger-details' && selectedFlight && (
          <Suspense fallback={<PageSkeleton label="Loading passenger form..." />}>
            <PassengerDetailsForm
              flight={selectedFlight}
              selectedClass={selectedClass}
              departureDate={searchQuery.departureDate}
              initialPassengers={passengersList}
              onBack={() => setActiveTab('listings')}
              onProceedToPayment={handleProceedToPayment}
              onOpenSeatModal={() => setIsSeatModalOpen(true)}
            />
          </Suspense>
        )}

        {/* PAYMENT */}
        {activeTab === 'payment' && selectedFlight && (
          <Suspense fallback={<PageSkeleton label="Loading payment checkout..." />}>
            <PaymentGateway
              flight={selectedFlight}
              selectedClass={selectedClass}
              passengers={passengersList}
              addOns={selectedAddOns}
              departureDate={searchQuery.departureDate}
              onBack={() => setActiveTab('passenger-details')}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </Suspense>
        )}

        {/* CONFIRMATION */}
        {activeTab === 'confirmation' && activeBooking && (
          <Suspense fallback={<PageSkeleton label="Loading ticket confirmation..." />}>
            <TicketConfirmation
              booking={activeBooking}
              onGoToDashboard={() => setActiveTab('dashboard')}
              onBookAnother={() => setActiveTab('search')}
              onVerifyTicket={handleVerifyWithParam}
            />
          </Suspense>
        )}

        {/* ROUTE MAP */}
        {activeTab === 'tracker' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                Flight Corridor Map
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                Route Visualization
              </h2>
            </div>
            <Suspense fallback={<MapSkeleton />}>
              <InteractiveRouteMap
                originAirportCode={selectedFlight?.departureAirport || searchQuery.origin}
                destAirportCode={selectedFlight?.arrivalAirport || searchQuery.destination}
                flight={selectedFlight || undefined}
              />
            </Suspense>
          </div>
        )}

        {/* FLIGHT STATUS */}
        {activeTab === 'status' && (
          <Suspense fallback={<PageSkeleton label="Loading flight status..." />}>
            <FlightStatusView
              onSelectRoute={(origin, dest) => {
                setSearchQuery((prev) => ({ ...prev, origin, destination: dest }));
                setActiveTab('listings');
              }}
            />
          </Suspense>
        )}

        {/* AI ASSISTANT */}
        {activeTab === 'ai' && (
          <Suspense fallback={<PageSkeleton label="Loading AI assistant..." />}>
            <AiAssistantView
              onSelectFlight={handleSelectFlight}
              onHighlightDestination={(dest, orig) => {
                setSearchQuery((prev) => ({
                  ...prev,
                  destination: dest,
                  ...(orig ? { origin: orig } : {}),
                }));
              }}
              onOpenRouteMap={handleOpenRouteMap}
            />
          </Suspense>
        )}

        {/* AIRPORTS */}
        {activeTab === 'airports' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Suspense fallback={<PageSkeleton label="Loading airports directory..." />}>
              <AirportsExplorer
                onSelectOrigin={(code) => {
                  setSearchQuery((prev) => ({ ...prev, origin: code }));
                  setActiveTab('search');
                }}
                onSelectDestination={(code) => {
                  setSearchQuery((prev) => ({ ...prev, destination: code }));
                  setActiveTab('listings');
                }}
                onViewRoute={(code) => {
                  setSearchQuery((prev) => ({ ...prev, destination: code }));
                  setActiveTab('tracker');
                }}
              />
            </Suspense>
          </div>
        )}

        {/* DESTINATIONS */}
        {activeTab === 'destinations' && (
          <Suspense fallback={<PageSkeleton label="Loading destinations..." />}>
            <DestinationsExplorer
              onSelectDestination={handleSelectDestinationPreview}
              onSearchDestination={handleSearchToDestination}
              selectedDestinationCode={searchQuery.destination}
              originCode={searchQuery.origin}
            />
          </Suspense>
        )}

        {/* OFFERS */}
        {activeTab === 'offers' && (
          <Suspense fallback={<PageSkeleton label="Loading offers..." />}>
            <FestivalOffersModal onApplyOfferCode={() => setActiveTab('search')} />
          </Suspense>
        )}

        {/* SCHEDULE */}
        {activeTab === 'schedule' && (
          <Suspense fallback={<PageSkeleton label="Loading flight schedule..." />}>
            <FlightScheduleView
              onSelectRoute={(origin, dest) => {
                setSearchQuery((prev) => ({ ...prev, origin, destination: dest }));
                setActiveTab('listings');
              }}
            />
          </Suspense>
        )}

        {/* DASHBOARD */}
        {activeTab === 'dashboard' && (
          <Suspense fallback={<PageSkeleton label="Loading your bookings..." />}>
            <UserDashboard
              onViewBooking={(booking) => {
                setActiveBooking(booking);
                setActiveTab('confirmation');
              }}
              onBookFlight={() => setActiveTab('search')}
            />
          </Suspense>
        )}

        {/* VERIFY TICKET */}
        {activeTab === 'verify' && (
          <Suspense fallback={<PageSkeleton label="Loading ticket verifier..." />}>
            <TicketVerificationView
              onViewBooking={(booking) => {
                setActiveBooking(booking);
                setActiveTab('confirmation');
              }}
              onBookFlight={() => setActiveTab('search')}
            />
          </Suspense>
        )}

        {/* ABOUT / FOUNDER */}
        {(activeTab === 'about' || activeTab === 'founder') && (
          <Suspense fallback={<PageSkeleton label="Loading about page..." />}>
            <AboutFounder
              onBookFlight={() => setActiveTab('search')}
              onExploreAirports={() => setActiveTab('airports')}
              onOpenAdmin={() => setActiveTab('admin')}
            />
          </Suspense>
        )}

        {/* CONTACT */}
        {activeTab === 'contact' && (
          <Suspense fallback={<PageSkeleton label="Loading contact page..." />}>
            <ContactView />
          </Suspense>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <Suspense fallback={<PageSkeleton label="Loading profile..." />}>
            <ProfileView onOpenBookings={() => setActiveTab('dashboard')} />
          </Suspense>
        )}

        {/* ADMIN */}
        {activeTab === 'admin' && (
          <Suspense fallback={<PageSkeleton label="Loading admin console..." />}>
            <AdminPanel />
          </Suspense>
        )}
      </main>

      {selectedFlight && (
        <SeatSelectionModal
          isOpen={isSeatModalOpen}
          onClose={() => setIsSeatModalOpen(false)}
          flight={selectedFlight}
          selectedClass={selectedClass}
          passengers={passengersList}
          onConfirmSeats={(assignments) => {
            setPassengersList((prev) =>
              prev.map((p) => {
                const assigned = assignments.find((a) => a.passengerId === p.id);
                return assigned ? { ...p, seatNumber: assigned.seatNumber } : p;
              })
            );
          }}
        />
      )}

      <AuthModal />
      <AiConciergeChat />

      {/* Clean Corporate Footer */}
      <footer className="mt-14 bg-[#0B1F3A] text-white border-t border-white/10 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10 text-xs">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0284C7] flex items-center justify-center">
                  <Plane className="w-4 h-4 -rotate-45" />
                </div>
                <span className="font-bold text-lg tracking-tight">SkyWings Global</span>
              </div>
              <p className="text-sky-100/75 leading-relaxed">
                Your Journey Starts Here. Domestic, regional, and international flight booking platform with INR fares.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-sky-300 text-[11px]">Company</h4>
              <p className="text-sky-100">Founder: <strong>{companyProfile.founder_name}</strong></p>
              <p className="text-sky-100">CEO: <strong>{companyProfile.ceo_name}</strong></p>
              <p className="text-sky-100/75">Display Name: {companyProfile.short_name}</p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-sky-300 text-[11px]">Explore</h4>
              <ul className="space-y-1.5 text-sky-100/80">
                {[
                  { id: 'search', label: 'Home' },
                  { id: 'destinations', label: 'Destinations' },
                  { id: 'airports', label: 'Airports' },
                  { id: 'offers', label: 'Festival Offers' },
                  { id: 'status', label: 'Flight Status' },
                ].map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(link.id)}
                      className="hover:text-white cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-sky-300 text-[11px]">Support</h4>
              <ul className="space-y-1.5 text-sky-100/80">
                {[
                  { id: 'dashboard', label: 'My Bookings' },
                  { id: 'verify', label: 'Verify Ticket' },
                  { id: 'ai', label: 'AI Assistant' },
                  { id: 'about', label: 'About Us' },
                  { id: 'contact', label: 'Contact' },
                  { id: 'admin', label: 'Admin Portal' },
                ].map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(link.id)}
                      className="hover:text-white cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sky-100/80">
            <div>
              <strong className="text-white">© 2026 SkyWings Global</strong>
              <span className="mx-2">•</span>
              <span>Founded &amp; Led by {companyProfile.founder_name}</span>
            </div>
            <div>Currency: Indian Rupees (₹)</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <MainAppContent />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}
