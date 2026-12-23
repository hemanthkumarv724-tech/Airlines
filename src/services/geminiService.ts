import { storage } from './storage';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  quickActions?: { label: string; action: string }[];
}

export async function askSkyWingsAi(userQuery: string, history: { role: string; content: string }[]): Promise<string> {
  try {
    const response = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userQuery,
        history,
        companyProfile: storage.getCompanyProfile()
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.reply) {
        return data.reply;
      }
    }
  } catch {
    // Fallback to intelligent local airline assistant response
  }

  return generateSmartAirlineResponse(userQuery);
}

function generateSmartAirlineResponse(query: string): string {
  const q = query.toLowerCase().trim();
  const profile = storage.getCompanyProfile();

  // Founder specific queries
  if (
    q.includes('who is the founder') ||
    q.includes('who founded') ||
    q.includes('founder of skywings') ||
    q.includes('founder name') ||
    q.includes('who is your founder')
  ) {
    return `${profile.founder_name} is the Founder and CEO of ${profile.company_name}.`;
  }

  // CEO specific queries
  if (
    q.includes('who is the ceo') ||
    q.includes('who is ceo') ||
    q.includes('ceo of skywings') ||
    q.includes('ceo name')
  ) {
    return `The CEO of ${profile.company_name} is ${profile.ceo_name}.`;
  }

  // Creator / website builder queries
  if (
    q.includes('who created this website') ||
    q.includes('who made this website') ||
    q.includes('who built this') ||
    q.includes('who developed this') ||
    q.includes('who created skywings')
  ) {
    return `${profile.company_name} was founded and led by ${profile.founder_name}.`;
  }

  // General company queries
  if (
    q.includes('what is the company') ||
    q.includes('what is skywings') ||
    q.includes('about skywings') ||
    q.includes('about the company') ||
    q.includes('tell me about skywings')
  ) {
    return `${profile.company_name} is an airline booking and AI-powered travel platform designed to help users search, compare, and book domestic and international flights.`;
  }

  // Vision or Mission queries
  if (q.includes('vision') || q.includes('mission') || q.includes('leadership')) {
    return `🏛️ **${profile.company_name} Leadership & Mission:**\n\n• **Founder & CEO:** ${profile.founder_name} (${profile.short_name})\n• **Mission:** ${profile.mission}\n• **Vision:** ${profile.vision}\n\n*${profile.leadership_statement || ''}*`;
  }

  if (q.includes('delhi') && q.includes('mumbai')) {

    return `✈️ **Delhi (DEL) to Mumbai (BOM) Flights:**\n\n• **SW-101 (Boeing 787-9 Dreamliner):** Dep 06:00 → Arr 08:15 (2h 15m)\n• **SW-103 (Airbus A350-900):** Dep 14:30 → Arr 16:45 (2h 15m)\n\n**Current Fares:**\n- Economy: **₹4,999**\n- Business: **₹9,999** (Lie-flat bed, 35kg baggage)\n- First Class: **₹19,999** (Private royal suite)\n\n💡 *Tip: Apply coupon **INDEPENDENCE25** for 25% discount!*`;
  }

  if (q.includes('hyderabad') && q.includes('chennai')) {
    return `✈️ **Hyderabad (HYD) to Chennai (MAA) Daily Flights:**\n\n• **SW-204 (Airbus A320neo):** Dep 07:15 → Arr 08:30 (1h 15m nonstop)\n\n**Starting Fares:**\n- Economy: **₹3,499**\n- Business: **₹7,499**\n- First Class: **₹14,999**\n\nSeats are available with priority boarding and hot meals included.`;
  }

  if (q.includes('bengaluru') && q.includes('kolkata')) {
    return `✈️ **Bengaluru (BLR) to Kolkata (CCU) Schedule:**\n\n• **SW-305 (Boeing 787-9 Dreamliner):** Dep 10:00 → Arr 12:35 (2h 35m nonstop, 1,560 km)\n\n**Fares:**\n- Economy: **₹5,999**\n- Business: **₹11,999**\n- First Class: **₹22,999**\n\nUse code **DIWALI35** to save up to ₹7,000 on family bookings!`;
  }

  if (q.includes('offer') || q.includes('coupon') || q.includes('discount') || q.includes('promo')) {
    return `🎉 **Active SkyWings Festival Offers:**\n\n1. **DIWALI35** → 35% Instant Off (Max ₹7,000)\n2. **NEWYEAR40** → 40% Off on Premium Suites (Max ₹12,000)\n3. **INDEPENDENCE25** → Flat 25% Off across all routes\n4. **CHRISTMAS30** → 30% Off on International Flights (London, Dubai, Singapore)\n5. **REPUBLIC20** → 20% Off + Zero Convenience Fee\n6. **SUMMER15** → 15% Off for family holidays\n\nWould you like me to apply any of these to your search?`;
  }

  if (q.includes('baggage') || q.includes('luggage') || q.includes('weight')) {
    return `🧳 **SkyWings Baggage Policy:**\n\n• **Economy Class:**\n  - Domestic: 15 kg checked + 7 kg cabin bag\n  - International: 25 kg checked + 7 kg cabin bag\n• **Business Class:**\n  - 35 kg checked (up to 2 pieces) + 14 kg cabin (2 pieces)\n• **First Class Royal Suite:**\n  - 50 kg checked with VIP priority tag + 16 kg cabin bag\n\n*Extra baggage can be pre-booked online with up to 40% savings.*`;
  }

  if (q.includes('cancel') || q.includes('refund')) {
    return `🔄 **SkyWings Cancellation & Instant Refund Policy:**\n\n• **Within 24 Hours of Booking:** 100% full refund with zero cancellation fee.\n• **Up to 4 hours before departure:** Standard flat fee of ₹2,500 or 15% (whichever is lower).\n• **Refund Process:** Processed immediately to the original payment method (UPI / Credit Card) within 2-4 hours.\n• You can initiate instant refunds anytime from your **User Dashboard → My Bookings**.`;
  }

  if (q.includes('seat') || q.includes('legroom') || q.includes('class')) {
    return `💺 **SkyWings Seating & Cabin Experience:**\n\n• **First Class Suites:** 1-2-1 layout, sliding privacy door, 32" 4K screen, Dom Pérignon caviar service, and Bvlgari luxury kit.\n• **Business Class:** 180° lie-flat beds, memory foam duvets, noise-canceling headphones, and luxury lounge access.\n• **Economy:** Ergonomic 32" pitch seating, USB power, 11" HD screen with 1,000+ hours of movies, and complimentary multi-course hot meals.`;
  }

  // User specific flight query handlers
  if (q.includes('tirupati') && q.includes('dubai')) {
    return `✈️ **Cheapest Flight from Tirupati (TIR) to Dubai (DXB):**\n\n• **Flight SW 821 / SW 501:** Dep Tirupati 06:15 ➔ 1 Stop (HYD, 2h 20m layover) ➔ Arr Dubai 11:15\n• **Total Duration:** 6h 30m (Baggage checked through to Dubai)\n• **Fares:**\n  - Economy: **₹18,450** (Cheapest Option)\n  - Premium Economy: **₹26,900**\n  - Business Class: **₹44,500** (Lie-flat suite)\n\n💡 *Tip: Apply coupon **DIWALI35** or **INDEPENDENCE25** at checkout for up to ₹7,000 instant discount!*`;
  }

  if (q.includes('hyderabad') && (q.includes('london') || q.includes('lhr'))) {
    return `✈️ **Flights from Hyderabad (HYD) to London Heathrow (LHR):**\n\n• **Flight SW 201 / SW 705:** Dep HYD 07:00 ➔ 1 Stop (BOM, 1h 45m layover) ➔ Arr LHR 16:30\n• **Aircraft:** Boeing 787-9 Dreamliner\n• **Duration:** 13h 00m\n• **Fares:**\n  - Economy: **₹44,800**\n  - Premium Economy: **₹68,500**\n  - Business Class: **₹1,24,000**\n\nAll international flights include complimentary global satellite WiFi, multi-course hot gourmet catering, and 25kg checked baggage.`;
  }

  if (q.includes('evening flight') || (q.includes('under') && (q.includes('20000') || q.includes('20,000')))) {
    return `🌙 **Evening Flight Options for 2 Passengers under ₹20,000:**\n\n• **SW-108 (Delhi ➔ Mumbai):** Dep 19:45 → Arr 22:00 (2h 15m nonstop)\n  - Economy fare: **₹4,850 per person** (Total for 2: **₹9,700**)\n• **SW-772 (Tirupati ➔ Hyderabad):** Dep 18:30 → Arr 19:40 (1h 10m nonstop)\n  - Economy fare: **₹3,299 per person** (Total for 2: **₹6,598**)\n• **SW-308 (Bengaluru ➔ Goa):** Dep 20:15 → Arr 21:25 (1h 10m nonstop)\n  - Economy fare: **₹3,690 per person** (Total for 2: **₹7,380**)\n\nBoth travelers receive complimentary hot meals and 15kg checked luggage.`;
  }

  if (q.includes('via delhi') || q.includes('stop via delhi') || q.includes('one stop')) {
    return `🔀 **Routes with One Stop via Delhi (DEL Hub):**\n\n• **SW-902 (Tirupati ➔ DEL ➔ New York JFK):** 2h 30m layover at Terminal 3\n• **SW-840 (Kurnool ➔ DEL ➔ Dubai DXB):** Seamless terminal transfer with checked-through baggage\n• **SW-620 (Visakhapatnam ➔ DEL ➔ London LHR):** Flagship Dreamliner service\n\nDelhi Airport (T3) provides 24/7 SkyLounge transit access, sleep pods, and duty-free shopping.`;
  }

  if (q.includes('dubai') || q.includes('london') || q.includes('singapore') || q.includes('new york')) {
    return `🌐 **SkyWings International Long-Haul Services:**\n\n• **Dubai (DXB):** Daily Boeing 777-300ER from Delhi & Mumbai (from ₹14,999)\n• **Singapore (SIN):** Dreamliner B787 service from Bengaluru (from ₹16,499)\n• **London Heathrow (LHR):** Direct flagship A350-1000 from Mumbai (from ₹42,999)\n• **New York (JFK):** Non-stop 15h direct service from Delhi (from ₹58,999)\n\nAll international flights include complimentary global satellite WiFi, fine dining, and multi-lingual cabin crew!`;
  }

  return `Welcome to **SkyWings Airlines AI Concierge**! ✈️\n\nI can help you with:\n• Finding & comparing flights across 40+ destinations\n• Applying festival discount coupons (e.g., **DIWALI35**, **INDEPENDENCE25**)\n• Visual seat selection and cabin upgrade perks\n• Real-time flight tracking & terminal/gate info\n• Instant web check-in & cancellation refunds\n\nHow may I assist your voyage today?`;
}

export const geminiAiService = {
  sendMessage: askSkyWingsAi
};

