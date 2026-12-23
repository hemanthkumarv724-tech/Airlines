import React, { useState } from 'react';
import { Send, Plane, ArrowRight, Bot, Clock, Compass, Languages, MapPin } from 'lucide-react';
import { CabinClass, Flight } from '../types';
import { useLanguage, LanguageCode, LANGUAGES } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface AiAssistantViewProps {
  onSelectFlight: (flight: Flight, cabinClass: CabinClass) => void;
  onHighlightDestination?: (destCode: string, originCode?: string) => void;
  onOpenRouteMap?: (flight: Flight) => void;
}

const EXAMPLE_PROMPTS = [
  'Show flights from Tirupati to Bengaluru',
  'Show me flights from Mumbai to Dubai in Telugu',
  'Find a business-class flight from Hyderabad to London',
  'Show popular places near the Delhi airport',
  'Which languages are commonly used in Chennai?',
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  onSelectFlight,
  onHighlightDestination,
  onOpenRouteMap,
}) => {
  const { formatPrice, setLanguage } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<
    Array<{
      query: string;
      explanation: string;
      source: string;
      flights: Flight[];
      cabinClass: CabinClass;
      destination?: any;
      requestedLanguageCode?: string;
    }>
  >([]);

  const runSearch = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setLoading(true);
    setPrompt('');

    try {
      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: clean }),
      });
      const data = await res.json();

      if (data.destination?.airportCode && onHighlightDestination) {
        onHighlightDestination(data.destination.airportCode, data.parsed?.origin);
      }

      setHistory((prev) => [
        {
          query: clean,
          explanation: data.explanation || 'No flights matched your criteria.',
          source: data.source === 'gemini' ? 'Gemini + Live Directory' : 'Structured Search & Directory',
          flights: Array.isArray(data.searchResult?.results) ? data.searchResult.results : [],
          cabinClass: (data.parsed?.cabinClass || 'economy') as CabinClass,
          destination: data.destination || null,
          requestedLanguageCode: data.parsed?.requestedLanguageCode,
        },
        ...prev,
      ]);
    } catch {
      setHistory((prev) => [
        {
          query: clean,
          explanation: 'Could not reach the search service right now. Please retry.',
          source: 'Error',
          flights: [],
          cabinClass: 'economy',
        },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const applyLanguage = (code: string) => {
    setLanguage(code as LanguageCode);
    updateProfile({ preferredLanguage: code });
    fetch('/api/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id || 'guest', preferredLanguage: code }),
    }).catch(() => {});
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg space-y-4">
        <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider">
          <Bot className="w-4 h-4" />
          <span>SkyWings Smart AI Travel Assistant</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold">Ask about routes, attractions, or local languages</h2>
        <p className="text-xs sm:text-sm text-sky-100/80 max-w-2xl">
          Every answer pulls actual airport, language, attraction, and flight data from the backend. Selecting a flight
          highlights the destination and updates the route map automatically.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(prompt);
          }}
          className="flex flex-col sm:flex-row gap-2.5 pt-1"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Find a business-class flight from Hyderabad to London"
            className="flex-1 px-4 py-3 rounded-xl bg-white text-[#0B1F3A] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Searching...' : 'Ask Assistant'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => runSearch(ex)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky-100 text-xs cursor-pointer text-left"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {history.map((item, idx) => {
        const reqLangObj = item.requestedLanguageCode
          ? LANGUAGES.find((l) => l.code === item.requestedLanguageCode)
          : null;

        return (
          <div key={idx} className="sw-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">&ldquo;{item.query}&rdquo;</h3>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{item.source}</span>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{item.explanation}</p>

            {/* Optional voluntary language switch suggestion */}
            {reqLangObj && (
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-[#0B1F3A] dark:text-sky-100">
                  <Languages className="w-4 h-4 text-[#0284C7]" />
                  <span>Want to switch the website language to {reqLangObj.nativeName} ({reqLangObj.name})?</span>
                </span>
                <button
                  type="button"
                  onClick={() => applyLanguage(reqLangObj.code)}
                  className="px-3 py-1.5 rounded-lg bg-[#0284C7] text-white font-bold cursor-pointer"
                >
                  Switch to {reqLangObj.name}
                </button>
              </div>
            )}

            {/* Destination Attractions & Languages Card */}
            {item.destination && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#0284C7]" />
                    {item.destination.city} ({item.destination.airportCode}) · {item.destination.country}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{item.destination.airportName}</span>
                </div>
                {item.destination.attractions?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#0284C7]" />
                    {item.destination.attractions.map((place: string) => (
                      <span key={place} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
                        {place}
                      </span>
                    ))}
                  </div>
                )}
                {item.destination.suggestedLanguages?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5 text-[#0284C7]" />
                    {item.destination.suggestedLanguages.map((l: any) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => applyLanguage(l.code)}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#0284C7] text-[11px] font-semibold cursor-pointer"
                      >
                        {l.nativeName} ({l.name})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {item.flights.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {item.flights.slice(0, 6).map((f) => {
                  const price = f.prices[item.cabinClass] || f.prices.economy;
                  return (
                    <div
                      key={f.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A] dark:text-white">
                          <Plane className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          <span className="font-mono">{f.flightNumber}</span>
                          <span>
                            {f.departureAirport} → {f.arrivalAirport}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 tabular-nums">
                          <Clock className="w-3 h-3" />
                          <span>
                            {f.departureTime} – {f.arrivalTime} ({f.duration})
                          </span>
                          <span>• {f.stops === 0 ? 'Direct' : `Via ${f.stopAirport || 'Hub'}`}</span>
                        </div>
                        {onOpenRouteMap && (
                          <button
                            type="button"
                            onClick={() => {
                              onHighlightDestination?.(f.arrivalAirport, f.departureAirport);
                              onOpenRouteMap(f);
                            }}
                            className="mt-1.5 text-[11px] font-semibold text-[#0284C7] dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            Preview on route map
                          </button>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-bold text-sm text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                          {formatPrice(price)}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onHighlightDestination?.(f.arrivalAirport, f.departureAirport);
                            onSelectFlight(f, item.cabinClass);
                          }}
                          className="mt-1 px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Select</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
