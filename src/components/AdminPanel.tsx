import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plane,
  Tag,
  Ticket,
  Plus,
  Trash2,
  CheckCircle2,
  Building,
  Save,
  Users,
  Search,
  MessageSquare,
  Globe,
  BarChart3,
  Gauge,
  MapPin,
  Upload,
} from 'lucide-react';
import { Flight, FestivalOffer, FlightStatus, CompanyProfile } from '../types';
import { storage } from '../services/storage';
import { AIRPORTS } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const AdminPanel: React.FC = () => {
  const { formatPrice } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'performance' | 'flights' | 'bookings' | 'offers' | 'airports' | 'destinations' | 'users' | 'ai' | 'messages' | 'company'
  >('overview');

  const [flights, setFlights] = useState<Flight[]>(() => storage.getFlights());
  const [offers, setOffers] = useState<FestivalOffer[]>(() => storage.getOffers());
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() => storage.getCompanyProfile());
  const [overview, setOverview] = useState<any>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [newOfferCode, setNewOfferCode] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState(20);
  const [newOfferFestival, setNewOfferFestival] = useState('');

  // Performance, Airports & Destinations admin state
  const [perf, setPerf] = useState<any>(null);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);
  const [aptForm, setAptForm] = useState({ code: '', icaoCode: '', city: '', state: '', name: '', country: 'India', countryCode: 'IN', airportType: 'regional', lat: '13.6325', lng: '79.5433', timezone: 'Asia/Kolkata', providerAvailable: true });
  const [importJson, setImportJson] = useState('');
  const [destForm, setDestForm] = useState({ airportCode: 'BLR', landmarkLabel: '', description: '', attractionsText: '', imageAttribution: '', imageLicense: 'SkyWings Platform Asset' });
  const [managedAirportRows, setManagedAirportRows] = useState<any[]>([]);
  const [managedDestRows, setManagedDestRows] = useState<any[]>([]);

  const loadOverview = () => {
    fetch('/api/admin/overview')
      .then((res) => res.json())
      .then((data) => setOverview(data))
      .catch(() => {});
    fetch('/api/admin/performance')
      .then((res) => res.json())
      .then((data) => setPerf(data))
      .catch(() => {});
    fetch('/api/airports?limit=50')
      .then((res) => res.json())
      .then((data) => setManagedAirportRows(Array.isArray(data?.airports) ? data.airports : []))
      .catch(() => {});
    fetch('/api/destinations')
      .then((res) => res.json())
      .then((data) => setManagedDestRows(Array.isArray(data?.destinations) ? data.destinations : []))
      .catch(() => {});
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-admin-role': user.role || 'user',
  };

  const handleSaveAirport = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);
    const res = await fetch('/api/admin/airports', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        ...aptForm,
        lat: Number(aptForm.lat),
        lng: Number(aptForm.lng),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminMsg(data.error || 'Failed to save airport.');
      return;
    }
    setAdminMsg(`Saved airport ${data.airport.code} (${data.stats.totalAirports} total in DB).`);
    setAptForm((f) => ({ ...f, code: '', icaoCode: '', city: '', name: '' }));
    loadOverview();
  };

  const handleImportAirports = async () => {
    setAdminMsg(null);
    try {
      const parsed = JSON.parse(importJson);
      const rows = Array.isArray(parsed) ? parsed : parsed.airports;
      if (!Array.isArray(rows)) {
        setAdminMsg('JSON must be an array of airports or { "airports": [...] }.');
        return;
      }
      const res = await fetch('/api/admin/airports/import', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ airports: rows }),
      });
      const data = await res.json();
      setAdminMsg(res.ok ? `Import complete: ${data.added} added, ${data.updated} updated.` : data.error || 'Import failed.');
      setImportJson('');
      loadOverview();
    } catch {
      setAdminMsg('Invalid JSON payload. Check format from scripts/import-ourairports.ts.');
    }
  };

  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);
    const res = await fetch('/api/admin/destinations', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        airportCode: destForm.airportCode,
        landmarkLabel: destForm.landmarkLabel || undefined,
        description: destForm.description || undefined,
        attractions: destForm.attractionsText ? destForm.attractionsText.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        imageAttribution: destForm.imageAttribution || undefined,
        imageLicense: destForm.imageLicense || undefined,
      }),
    });
    const data = await res.json();
    setAdminMsg(res.ok ? `Updated destination metadata for ${data.destination?.airportCode}.` : data.error || 'Update failed.');
    loadOverview();
  };

  const refreshLocal = () => {
    setFlights(storage.getFlights());
    setOffers(storage.getOffers());
    setCompanyProfile(storage.getCompanyProfile());
    loadOverview();
  };

  const handleUpdateStatus = (flightId: string, status: FlightStatus) => {
    storage.updateFlightStatus(flightId, status);
    refreshLocal();
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferCode.trim() || !newOfferFestival.trim()) return;
    storage.saveOffer({
      id: `off-${Date.now()}`,
      code: newOfferCode.toUpperCase().trim(),
      festivalName: newOfferFestival.trim(),
      title: `${newOfferFestival.trim()} Offer`,
      description: `Save ${newOfferDiscount}% on eligible domestic and international bookings.`,
      discountPercent: Number(newOfferDiscount),
      maxDiscount: 5000,
      minBookingValue: 3000,
      validTill: '2026-12-31',
      badge: 'FESTIVAL OFFER',
    });
    setNewOfferCode('');
    setNewOfferFestival('');
    refreshLocal();
  };

  const handleDeleteOffer = (code: string) => {
    storage.deleteOffer(code);
    refreshLocal();
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    storage.updateCompanyProfile(companyProfile);
    try {
      await fetch('/api/company/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(companyProfile),
      });
    } catch {
      // Saved locally
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    refreshLocal();
  };

  const metrics = overview?.metrics || {
    totalRevenue: 0,
    totalRefunds: 0,
    totalBookings: storage.getBookings().length,
    totalAirports: AIRPORTS.length,
    totalSearches: 0,
    totalAiQueries: 0,
    totalContactMessages: 0,
    totalUsers: 1,
  };

  const tabs = [
    { id: 'overview' as const, label: 'Overview', Icon: BarChart3 },
    { id: 'performance' as const, label: 'Performance', Icon: Gauge },
    { id: 'flights' as const, label: `Flights (${flights.length})`, Icon: Plane },
    { id: 'bookings' as const, label: `Bookings & Refunds (${metrics.totalBookings})`, Icon: Ticket },
    { id: 'offers' as const, label: `Offers (${offers.length})`, Icon: Tag },
    { id: 'airports' as const, label: `Airports (${perf?.airportStats?.totalAirports || metrics.totalAirports})`, Icon: Globe },
    { id: 'destinations' as const, label: `Destinations (${managedDestRows.length})`, Icon: MapPin },
    { id: 'users' as const, label: `Users (${metrics.totalUsers})`, Icon: Users },
    { id: 'ai' as const, label: `AI Activity (${metrics.totalAiQueries})`, Icon: Search },
    { id: 'messages' as const, label: `Messages (${metrics.totalContactMessages})`, Icon: MessageSquare },
    { id: 'company' as const, label: 'Company Profile', Icon: Building },
  ];

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0284C7] flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
            <p className="text-xs text-sky-200">
              Operations, bookings, offers, airports, analytics, support inbox, and company profile.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
        >
          Refresh Analytics
        </button>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === id
                ? 'bg-[#0284C7] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Confirmed Revenue (Demo)', value: formatPrice(metrics.totalRevenue) },
              { label: 'Refunds Issued (Demo)', value: formatPrice(metrics.totalRefunds) },
              { label: 'Backend Bookings', value: String(metrics.totalBookings) },
              { label: 'Airports in Database', value: String(metrics.totalAirports) },
              { label: 'Flight Searches Logged', value: String(metrics.totalSearches) },
              { label: 'AI Queries Logged', value: String(metrics.totalAiQueries) },
              { label: 'Support Messages', value: String(metrics.totalContactMessages) },
              { label: 'Registered Users', value: String(metrics.totalUsers) },
            ].map((m) => (
              <div key={m.label} className="sw-card rounded-2xl p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {m.label}
                </div>
                <div className="text-2xl font-bold text-[#0B1F3A] dark:text-white mt-1 tabular-nums">{m.value}</div>
              </div>
            ))}
          </div>

          <div className="sw-card rounded-2xl p-6">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white mb-3">Recent Flight Searches</h3>
            {(overview?.searchHistory || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No flight searches logged yet in this session.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {overview.searchHistory.slice(0, 10).map((s: any) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-2"
                  >
                    <span className="font-semibold text-[#0B1F3A] dark:text-white">
                      {s.origin || 'ANY'} → {s.destination || 'ANY'}
                      {s.viaAirport ? ` (via ${s.viaAirport})` : ''}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {s.resultCount} result(s) • {new Date(s.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Performance & Cache Monitor */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Cache Hit Rate', value: `${perf?.cache?.hitRatePercent ?? 0}%` },
              { label: 'Cache Entries', value: String(perf?.cache?.entries ?? 0) },
              { label: 'Avg Query Latency', value: `${perf?.cache?.avgQueryMs ?? 0} ms` },
              { label: 'Server Heap Memory', value: `${perf?.memoryMb ?? 0} MB` },
            ].map((item) => (
              <div key={item.label} className="sw-card rounded-2xl p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{item.label}</div>
                <div className="text-2xl font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums mt-1">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="sw-card rounded-2xl p-6 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">Provider &amp; Optimization Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(perf?.integrations || {}).map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between">
                  <span className="capitalize font-semibold">{k}</span>
                  <span className="font-mono text-[#0284C7] dark:text-sky-400">{String(v)}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Media optimization active: 21 WebP full-size images (~2.5 MB) + 21 responsive 640w thumbnails (~750 KB), down from 18 MB JPG originals (~86%–96% reduction).
            </p>
          </div>
        </div>
      )}

      {/* Flights */}
      {activeTab === 'flights' && (
        <div className="sw-card rounded-2xl overflow-x-auto p-5">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                <th className="py-2.5 px-2">Flight</th>
                <th className="py-2.5 px-2">Route</th>
                <th className="py-2.5 px-2">Schedule</th>
                <th className="py-2.5 px-2">Economy Fare</th>
                <th className="py-2.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {flights.map((f) => (
                <tr key={f.id}>
                  <td className="py-3 px-2 font-mono font-bold text-[#0B1F3A] dark:text-sky-300">{f.flightNumber}</td>
                  <td className="py-3 px-2 font-semibold text-[#0B1F3A] dark:text-white">
                    {f.departureAirport} → {f.arrivalAirport}
                  </td>
                  <td className="py-3 px-2 tabular-nums text-slate-600 dark:text-slate-300">
                    {f.departureTime} – {f.arrivalTime}
                  </td>
                  <td className="py-3 px-2 tabular-nums font-semibold">{formatPrice(f.prices.economy)}</td>
                  <td className="py-3 px-2">
                    <select
                      value={f.status}
                      onChange={(e) => handleUpdateStatus(f.id, e.target.value as FlightStatus)}
                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      {(['Scheduled', 'On-Time', 'Boarding', 'In-Air', 'Landed', 'Delayed'] as FlightStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Bookings */}
      {activeTab === 'bookings' && (
        <div className="sw-card rounded-2xl overflow-x-auto p-5">
          <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white mb-3">Server Booking &amp; Refund Ledger</h3>
          {(overview?.bookings || []).length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No backend bookings confirmed yet. Complete a sandbox checkout to populate this ledger.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <th className="py-2.5 px-2">PNR</th>
                  <th className="py-2.5 px-2">Route</th>
                  <th className="py-2.5 px-2">Passenger</th>
                  <th className="py-2.5 px-2">Amount</th>
                  <th className="py-2.5 px-2">Payment</th>
                  <th className="py-2.5 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.bookings.map((b: any) => (
                  <tr key={b.bookingRef}>
                    <td className="py-3 px-2 font-mono font-bold text-[#0B1F3A] dark:text-sky-300">{b.bookingRef}</td>
                    <td className="py-3 px-2">
                      {b.flight?.departureAirport} → {b.flight?.arrivalAirport}
                    </td>
                    <td className="py-3 px-2">
                      {b.passengers?.[0]?.firstName} {b.passengers?.[0]?.lastName}
                    </td>
                    <td className="py-3 px-2 font-semibold tabular-nums">{formatPrice(b.totalAmount)}</td>
                    <td className="py-3 px-2 uppercase">{b.paymentStatus}</td>
                    <td className="py-3 px-2">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Offers */}
      {activeTab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddOffer} className="lg:col-span-4 sw-card rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#0284C7]" />
              <span>Add festival offer</span>
            </h3>
            <input
              type="text"
              required
              value={newOfferCode}
              onChange={(e) => setNewOfferCode(e.target.value.toUpperCase())}
              placeholder="Coupon code (e.g. PONGAL20)"
              className={inputCls}
            />
            <input
              type="text"
              required
              value={newOfferFestival}
              onChange={(e) => setNewOfferFestival(e.target.value)}
              placeholder="Festival / campaign name"
              className={inputCls}
            />
            <input
              type="number"
              min={5}
              max={60}
              value={newOfferDiscount}
              onChange={(e) => setNewOfferDiscount(Number(e.target.value))}
              className={inputCls}
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer">
              Publish Offer
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {offers.map((off) => (
              <div key={off.id} className="sw-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-[#0284C7] dark:text-sky-400">{off.code}</span>
                    <span className="font-bold text-sm text-[#0B1F3A] dark:text-white">{off.festivalName || off.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{off.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm tabular-nums">{off.discountPercent}%</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteOffer(off.code)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Airports Management & OurAirports Import */}
      {activeTab === 'airports' && (
        <div className="space-y-6">
          {adminMsg && (
            <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs font-semibold text-[#0B1F3A] dark:text-sky-100">
              {adminMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form onSubmit={handleSaveAirport} className="sw-card rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#0284C7]" />
                Add / Update Airport
              </h3>
              {user.role !== 'admin' && (
                <p className="text-[11px] rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 px-3 py-2 border border-amber-200 dark:border-amber-800/50">
                  Admin role is required to save or import airport records. Sign in with an admin account to apply changes.
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <input className={inputCls} placeholder="IATA (e.g. TRZ)" maxLength={3} required value={aptForm.code} onChange={(e) => setAptForm({ ...aptForm, code: e.target.value.toUpperCase() })} />
                <input className={inputCls} placeholder="ICAO (e.g. VOTR)" maxLength={4} value={aptForm.icaoCode} onChange={(e) => setAptForm({ ...aptForm, icaoCode: e.target.value.toUpperCase() })} />
                <input className={inputCls} placeholder="City" required value={aptForm.city} onChange={(e) => setAptForm({ ...aptForm, city: e.target.value })} />
                <input className={inputCls} placeholder="Country" required value={aptForm.country} onChange={(e) => setAptForm({ ...aptForm, country: e.target.value })} />
              </div>
              <input className={inputCls} placeholder="Official Airport Name" required value={aptForm.name} onChange={(e) => setAptForm({ ...aptForm, name: e.target.value })} />
              <div className="grid grid-cols-3 gap-2.5">
                <select className={inputCls} value={aptForm.airportType} onChange={(e) => setAptForm({ ...aptForm, airportType: e.target.value })}>
                  <option value="international">International</option>
                  <option value="domestic">Domestic</option>
                  <option value="regional">Regional</option>
                </select>
                <input className={inputCls} placeholder="Lat" value={aptForm.lat} onChange={(e) => setAptForm({ ...aptForm, lat: e.target.value })} />
                <input className={inputCls} placeholder="Lng" value={aptForm.lng} onChange={(e) => setAptForm({ ...aptForm, lng: e.target.value })} />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer">
                Save Airport Record
              </button>
            </form>

            <div className="sw-card rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-[#0284C7]" />
                Import OurAirports Data (JSON)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Run <code className="font-mono">npx tsx scripts/import-ourairports.ts --csv airports.csv</code> to convert open data, then paste up to 500 records below.
              </p>
              <textarea
                rows={5}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='{"airports":[{"code":"TRZ","icaoCode":"VOTR","name":"Tiruchirappalli Intl","city":"Tiruchirappalli","country":"India","countryCode":"IN","lat":10.765,"lng":78.709,"airportType":"international"}]}'
                className={inputCls + ' font-mono'}
              />
              <button
                type="button"
                onClick={handleImportAirports}
                disabled={!importJson.trim()}
                className="w-full py-2 rounded-xl bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426] text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Import Records &amp; Refresh Cache
              </button>
            </div>
          </div>

          <div className="sw-card rounded-2xl overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
                  <th className="py-2 px-2">IATA</th>
                  <th className="py-2 px-2">ICAO</th>
                  <th className="py-2 px-2">City</th>
                  <th className="py-2 px-2">Airport Name</th>
                  <th className="py-2 px-2">Country</th>
                  <th className="py-2 px-2">Type</th>
                  <th className="py-2 px-2">Provider</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(managedAirportRows.length > 0 ? managedAirportRows : AIRPORTS).map((a: any) => (
                  <tr key={a.code}>
                    <td className="py-2.5 px-2 font-mono font-bold text-[#0284C7]">{a.code}</td>
                    <td className="py-2.5 px-2 font-mono text-slate-500">{a.icaoCode}</td>
                    <td className="py-2.5 px-2 font-semibold">{a.city}</td>
                    <td className="py-2.5 px-2">{a.name}</td>
                    <td className="py-2.5 px-2">{a.country}</td>
                    <td className="py-2.5 px-2 capitalize">{a.airportType}</td>
                    <td className="py-2.5 px-2">{a.providerAvailable ? 'Bookable (Demo)' : 'Directory'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Destinations Manager */}
      {activeTab === 'destinations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSaveDestination} className="lg:col-span-5 sw-card rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">Update Destination Metadata</h3>
            {user.role !== 'admin' && (
              <p className="text-[11px] rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 px-3 py-2 border border-amber-200 dark:border-amber-800/50">
                Admin role is required to update destination metadata. Sign in with an admin account to apply changes.
              </p>
            )}
            <select
              className={inputCls}
              value={destForm.airportCode}
              onChange={(e) => setDestForm({ ...destForm, airportCode: e.target.value })}
            >
              {managedDestRows.map((d: any) => (
                <option key={d.airportCode} value={d.airportCode}>
                  {d.airportCode} — {d.city} ({d.country})
                </option>
              ))}
            </select>
            <input className={inputCls} placeholder="Landmark Label (e.g. Gateway of India)" value={destForm.landmarkLabel} onChange={(e) => setDestForm({ ...destForm, landmarkLabel: e.target.value })} />
            <textarea rows={3} className={inputCls} placeholder="Destination description" value={destForm.description} onChange={(e) => setDestForm({ ...destForm, description: e.target.value })} />
            <input className={inputCls} placeholder="Attractions (comma-separated)" value={destForm.attractionsText} onChange={(e) => setDestForm({ ...destForm, attractionsText: e.target.value })} />
            <input className={inputCls} placeholder="Image attribution" value={destForm.imageAttribution} onChange={(e) => setDestForm({ ...destForm, imageAttribution: e.target.value })} />
            <input className={inputCls} placeholder="Image license" value={destForm.imageLicense} onChange={(e) => setDestForm({ ...destForm, imageLicense: e.target.value })} />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer">
              Save Destination &amp; Clear Cache
            </button>
            {adminMsg && <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">{adminMsg}</p>}
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            {managedDestRows.slice(0, 18).map((d: any) => (
              <div key={d.airportCode} className="sw-card rounded-xl p-4 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#0B1F3A] dark:text-white">
                    {d.city} ({d.airportCode}) — <span className="font-normal text-slate-500">{d.landmarkLabel}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Languages: {(d.suggestedLanguages || []).map((l: any) => l.name).join(', ')} · {d.imageLicense}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#0284C7]">{d.localTime}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users */}
      {activeTab === 'users' && (
        <div className="sw-card rounded-2xl p-5 space-y-2 text-xs">
          {(overview?.users || []).map((u: any) => (
            <div key={u.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-bold text-[#0B1F3A] dark:text-white">{u.name}</div>
                <div className="text-slate-500 dark:text-slate-400">{u.email}</div>
              </div>
              <span className="uppercase font-semibold text-[#0284C7]">{u.role}</span>
            </div>
          ))}
        </div>
      )}

      {/* AI Activity */}
      {activeTab === 'ai' && (
        <div className="sw-card rounded-2xl p-5 space-y-2 text-xs">
          {(overview?.aiConversations || []).length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">No AI assistant searches recorded yet.</p>
          ) : (
            overview.aiConversations.map((c: any) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-bold text-[#0B1F3A] dark:text-white">&ldquo;{c.prompt}&rdquo;</div>
                <div className="text-slate-600 dark:text-slate-300">{c.replySummary}</div>
                <div className="text-[11px] text-slate-400">
                  Source: {c.source} • {c.resultCount} result(s) • {new Date(c.timestamp).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Support Messages */}
      {activeTab === 'messages' && (
        <div className="sw-card rounded-2xl p-5 space-y-2 text-xs">
          {(overview?.contactMessages || []).length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">No contact support messages submitted yet.</p>
          ) : (
            overview.contactMessages.map((m: any) => (
              <div key={m.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-bold text-[#0B1F3A] dark:text-white">{m.subject}</span>
                  <span className="font-mono text-slate-500">{m.id}</span>
                </div>
                <div className="text-slate-600 dark:text-slate-300">{m.message}</div>
                <div className="text-[11px] text-slate-400">
                  From: {m.name} ({m.email}) {m.bookingRef ? `• PNR: ${m.bookingRef}` : ''}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Company Profile */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveCompany} className="sw-card rounded-2xl p-6 space-y-4">
          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Company &amp; founder profile updated.</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Founder Full Name</label>
              <input
                type="text"
                required
                value={companyProfile.founder_name}
                onChange={(e) => setCompanyProfile((p) => ({ ...p, founder_name: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">CEO Full Name</label>
              <input
                type="text"
                required
                value={companyProfile.ceo_name}
                onChange={(e) => setCompanyProfile((p) => ({ ...p, ceo_name: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Short Display Name</label>
              <input
                type="text"
                required
                value={companyProfile.short_name}
                onChange={(e) => setCompanyProfile((p) => ({ ...p, short_name: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={companyProfile.company_name}
                onChange={(e) => setCompanyProfile((p) => ({ ...p, company_name: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Description</label>
            <textarea
              rows={3}
              value={companyProfile.description}
              onChange={(e) => setCompanyProfile((p) => ({ ...p, description: e.target.value }))}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Company Profile</span>
          </button>
        </form>
      )}
    </div>
  );
};
