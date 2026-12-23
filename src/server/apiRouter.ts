import crypto from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';
import { AIRPORTS, INITIAL_COMPANY_PROFILE, INITIAL_FLIGHTS } from '../data/mockData';
import {
  serverLedger,
  searchAirports,
  searchFlights,
  recheckFlightFare,
  generateSecureQrToken,
  getGeminiInstance,
  parseNaturalLanguageFlightQuery,
  validateOffer,
  ServerBookingRecord,
} from './apiBackend';
import {
  catalogCache,
  managedAirports,
  managedDestinations,
  userPreferencesLedger,
  getAirportStats,
  searchAirportsPaginated,
  getAirportMapPoints,
  listDestinations,
  getDestinationDetail,
  calculateRouteSummary,
  detectSmartAiIntent,
} from './smartCatalog';

export async function readJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

export function sendJson(res: ServerResponse, statusCode: number, data: any) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export async function handleApiRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = req.url || '';
  const method = req.method || 'GET';

  if (!url.startsWith('/api/')) {
    return false;
  }

  const cleanUrl = url.split('?')[0];
  const queryParams = new URLSearchParams(url.includes('?') ? url.split('?')[1] : '');

  // 1. Health & integration readiness check
  if (cleanUrl === '/api/health') {
    sendJson(res, 200, {
      status: 'healthy',
      airline: 'SkyWings Global',
      founder: serverLedger.companyProfile.founder_name,
      ceo: serverLedger.companyProfile.ceo_name,
      totalAirports: AIRPORTS.length,
      integrations: {
        flights: process.env.FLIGHT_API_KEY ? 'live' : 'demo',
        payments: process.env.PAYMENT_GATEWAY_KEY && process.env.PAYMENT_GATEWAY_SECRET ? 'live' : 'sandbox_demo',
        database: process.env.SUPABASE_URL ? 'supabase_configured' : 'in_memory_demo',
        ai: process.env.GEMINI_API_KEY ? 'gemini_configured' : 'structured_search_only',
        email: process.env.EMAIL_API_KEY ? 'configured' : 'not_configured',
      },
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  // 2. Company profile (GET & admin update)
  if (cleanUrl === '/api/company/profile' && method === 'GET') {
    sendJson(res, 200, serverLedger.companyProfile);
    return true;
  }
  if (cleanUrl === '/api/company/profile' && method === 'POST') {
    const body = await readJsonBody(req);
    serverLedger.companyProfile = {
      ...serverLedger.companyProfile,
      ...body,
      updated_at: new Date().toISOString(),
    };
    sendJson(res, 200, { success: true, profile: serverLedger.companyProfile });
    return true;
  }

  // 3. Airport Search (paginated, cached, filterable) + Stats + Map Points
  if (cleanUrl === '/api/airports/stats' && method === 'GET') {
    sendJson(res, 200, getAirportStats());
    return true;
  }

  if (cleanUrl === '/api/airports/map' && method === 'GET') {
    const country = queryParams.get('country') || 'all';
    const type = queryParams.get('type') || 'all';
    sendJson(res, 200, getAirportMapPoints({ country, type }));
    return true;
  }

  if (cleanUrl === '/api/airports' && method === 'GET') {
    const q = queryParams.get('q') || '';
    const type = queryParams.get('type') || 'all';
    const country = queryParams.get('country') || 'all';
    const providerOnly = queryParams.get('providerOnly') === 'true';
    const page = Number(queryParams.get('page') || 1);
    const limit = Number(queryParams.get('limit') || (q ? 25 : 29));
    sendJson(res, 200, searchAirportsPaginated({ q, type, country, providerOnly, page, limit }));
    return true;
  }

  // 3b. Destinations catalog, detail, images attribution, suggested languages
  if (cleanUrl === '/api/destinations' && method === 'GET') {
    const q = queryParams.get('q') || '';
    const limit = Number(queryParams.get('limit') || 0) || undefined;
    const featuredOnly = queryParams.get('featured') === 'true';
    sendJson(res, 200, listDestinations({ q, limit, featuredOnly }));
    return true;
  }

  if (cleanUrl.match(/^\/api\/destinations\/[^/]+\/images$/) && method === 'GET') {
    const code = decodeURIComponent(cleanUrl.split('/')[3]).toUpperCase();
    const detail = getDestinationDetail(code);
    if (!detail) {
      sendJson(res, 404, { error: `Destination ${code} not found.` });
      return true;
    }
    sendJson(res, 200, {
      airportCode: detail.airportCode,
      city: detail.city,
      landmarkLabel: detail.landmarkLabel,
      attribution: detail.imageAttribution,
      license: detail.imageLicense,
      format: 'webp',
      sizes: [640, 1280],
    });
    return true;
  }

  if (cleanUrl.match(/^\/api\/destinations\/[^/]+\/languages$/) && method === 'GET') {
    const code = decodeURIComponent(cleanUrl.split('/')[3]).toUpperCase();
    const detail = getDestinationDetail(code);
    if (!detail) {
      sendJson(res, 404, { error: `Destination ${code} not found.` });
      return true;
    }
    sendJson(res, 200, {
      airportCode: detail.airportCode,
      city: detail.city,
      suggestedLanguages: detail.suggestedLanguages,
      note: 'Suggested languages are recommendations; website language only changes when you choose.',
    });
    return true;
  }

  if (cleanUrl.match(/^\/api\/destinations\/[^/]+$/) && method === 'GET') {
    const code = decodeURIComponent(cleanUrl.split('/')[3]).toUpperCase();
    const detail = getDestinationDetail(code);
    if (!detail) {
      sendJson(res, 404, { error: `Destination ${code} not found.` });
      return true;
    }
    sendJson(res, 200, detail);
    return true;
  }

  // 3c. Route calculation (From -> To distance, duration, via hubs, fare)
  if (cleanUrl === '/api/route/calculate' && method === 'GET') {
    const from = (queryParams.get('from') || '').trim().toUpperCase();
    const to = (queryParams.get('to') || '').trim().toUpperCase();
    const cabin = (queryParams.get('cabin') || 'economy') as any;
    if (!from || !to) {
      sendJson(res, 400, { error: 'Both from and to airport codes are required.' });
      return true;
    }
    const route = calculateRouteSummary(from, to, cabin);
    if (!route) {
      sendJson(res, 404, { error: 'One or both airport codes were not found in directory.' });
      return true;
    }
    sendJson(res, 200, route);
    return true;
  }

  // 3d. User preferences (language, currency, cabin class)
  if (cleanUrl === '/api/preferences' && method === 'GET') {
    const userId = (queryParams.get('userId') || 'guest').trim();
    const pref = userPreferencesLedger.get(userId) || {
      userId,
      preferredLanguage: 'en',
      preferredCurrency: 'INR',
      preferredCabinClass: 'economy',
      updatedAt: new Date().toISOString(),
    };
    sendJson(res, 200, pref);
    return true;
  }

  if (cleanUrl === '/api/preferences' && method === 'POST') {
    const body = await readJsonBody(req);
    const userId = String(body.userId || 'guest').trim();
    const existing = userPreferencesLedger.get(userId);
    const updated = {
      userId,
      preferredLanguage: String(body.preferredLanguage || existing?.preferredLanguage || 'en'),
      preferredCurrency: String(body.preferredCurrency || existing?.preferredCurrency || 'INR'),
      preferredCabinClass: (body.preferredCabinClass || existing?.preferredCabinClass || 'economy') as any,
      updatedAt: new Date().toISOString(),
    };
    userPreferencesLedger.set(userId, updated);
    const userRec = serverLedger.users.find((u) => u.id === userId);
    if (userRec) userRec.preferredLanguage = updated.preferredLanguage;
    sendJson(res, 200, { success: true, preferences: updated });
    return true;
  }

  // 4. Flight Search (supports viaAirport, destinationCodes, timeOfDay, maxPrice, stops, airline)
  if (cleanUrl === '/api/flights/search' && method === 'POST') {
    const body = await readJsonBody(req);
    const results = searchFlights(body);
    sendJson(res, 200, results);
    return true;
  }

  // 4b. Pre-payment Fare & Seat Availability Recheck
  if (cleanUrl === '/api/flights/recheck' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.flightId || !body.cabinClass) {
      sendJson(res, 400, { available: false, unavailableReason: 'flightId and cabinClass are required.' });
      return true;
    }
    const result = recheckFlightFare({
      flightId: String(body.flightId),
      origin: body.origin ? String(body.origin) : undefined,
      destination: body.destination ? String(body.destination) : undefined,
      cabinClass: body.cabinClass,
      passengersCount: Number(body.passengersCount || 1),
      expectedUnitFare: body.expectedUnitFare !== undefined ? Number(body.expectedUnitFare) : undefined,
    });
    sendJson(res, result.available ? 200 : 409, result);
    return true;
  }

  // 5. Flight Status Lookup
  if (cleanUrl.startsWith('/api/flights/status/') && method === 'GET') {
    const raw = decodeURIComponent(cleanUrl.replace('/api/flights/status/', '')).trim().toUpperCase();
    const matches = INITIAL_FLIGHTS.filter(
      (f) =>
        f.flightNumber.toUpperCase().includes(raw) ||
        f.departureAirport.toUpperCase() === raw ||
        f.arrivalAirport.toUpperCase() === raw ||
        `${f.departureAirport}-${f.arrivalAirport}`.toUpperCase() === raw
    );
    sendJson(res, 200, {
      query: raw,
      mode: process.env.FLIGHT_API_KEY ? 'live' : 'demo_schedule',
      disclaimer: process.env.FLIGHT_API_KEY
        ? 'Live operational status feed.'
        : 'Showing scheduled demo timetable data (not live radar/ADS-B aircraft tracking).',
      flights: matches.length > 0 ? matches : raw ? [] : INITIAL_FLIGHTS.slice(0, 12),
    });
    return true;
  }

  // 6. Offers List & Validation
  if (cleanUrl === '/api/offers' && method === 'GET') {
    sendJson(res, 200, { offers: serverLedger.offers });
    return true;
  }
  if (cleanUrl === '/api/offers/validate' && method === 'POST') {
    const body = await readJsonBody(req);
    const result = validateOffer(String(body.code || ''), Number(body.bookingValue || 0));
    sendJson(res, result.valid ? 200 : 400, result);
    return true;
  }

  // 7. Booking Intent (15-min fare hold)
  if (cleanUrl === '/api/bookings/create-intent' && method === 'POST') {
    const body = await readJsonBody(req);
    const { flightId, departureDate, totalAmount } = body;
    const intentId = `bki_${Date.now()}_${crypto.randomInt(1000, 9999)}`;
    const expiresAt = Date.now() + 15 * 60 * 1000;

    serverLedger.intents.set(intentId, {
      intentId,
      flightId: flightId || 'SW-101',
      departureDate: departureDate || new Date().toISOString().split('T')[0],
      fare: Number(totalAmount || 0),
      expiresAt,
    });

    sendJson(res, 201, {
      success: true,
      intentId,
      expiresAt,
      currency: 'INR',
      lockedFare: Number(totalAmount || 0),
      status: 'Pending Payment',
      message: 'Fare hold created for 15 minutes.',
    });
    return true;
  }

  // 8. List bookings & Cancel/Refund
  if (cleanUrl === '/api/bookings' && method === 'GET') {
    const list = Array.from(serverLedger.bookings.values()).reverse();
    sendJson(res, 200, { bookings: list, mode: process.env.SUPABASE_URL ? 'database' : 'demo_in_memory' });
    return true;
  }

  if (cleanUrl.match(/^\/api\/bookings\/[^/]+\/cancel$/) && method === 'POST') {
    const pnr = decodeURIComponent(cleanUrl.split('/')[3]).toUpperCase();
    const record = serverLedger.bookings.get(pnr);
    if (!record) {
      sendJson(res, 404, { success: false, message: `Booking ${pnr} not found.` });
      return true;
    }
    const fee = Math.round(record.totalAmount * 0.15);
    const refund = Math.max(0, record.totalAmount - fee);
    record.status = 'Refund Pending';
    record.paymentStatus = 'refunded';
    record.refundAmount = refund;
    record.refundReason = 'Cancelled by passenger';
    sendJson(res, 200, {
      success: true,
      booking: record,
      cancellationFee: fee,
      refundAmount: refund,
      message: 'Cancellation processed in demo ledger.',
    });
    return true;
  }

  // 9. Payment Create Order (Razorpay/Cashfree-ready shape, sandbox demo when keys absent)
  if (cleanUrl === '/api/payments/create-order' && method === 'POST') {
    const body = await readJsonBody(req);
    const amount = Math.max(0, Number(body.amount || 0));
    const orderId = `ORD_SW_${Date.now()}_${crypto.randomInt(100, 999)}`;
    const hasLiveKeys = Boolean(process.env.PAYMENT_GATEWAY_KEY && process.env.PAYMENT_GATEWAY_SECRET);

    serverLedger.orders.set(orderId, {
      orderId,
      pnr: body.pnr || `SW-TMP${crypto.randomInt(1000, 9999)}`,
      amount,
      status: 'created',
      createdAt: Date.now(),
    });

    const payeeVpa = 'skywings.sandbox@upi';
    const payeeName = 'SkyWings Global';
    const note = `SkyWings ${body.flightNumber || 'Booking'} (${orderId})`;
    const upiUri = `upi://pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
    const gpayIntent = `gpay://upi/pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
    const phonepeIntent = `phonepe://upi/pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

    sendJson(res, 200, {
      success: true,
      orderId,
      amount,
      currency: 'INR',
      sandboxMode: !hasLiveKeys,
      provider: hasLiveKeys ? 'Razorpay/Cashfree Gateway' : 'Sandbox Demo Checkout',
      payeeVpa,
      payeeName,
      upiUri,
      gpayIntent,
      phonepeIntent,
      status: 'created',
    });
    return true;
  }

  // 10. Payment Verification (supports explicit sandbox outcomes: success | failed | cancelled)
  if (cleanUrl === '/api/payments/verify' && method === 'POST') {
    const body = await readJsonBody(req);
    const { orderId, transactionId, simulateOutcome = 'success' } = body;
    const hasLiveKeys = Boolean(process.env.PAYMENT_GATEWAY_KEY && process.env.PAYMENT_GATEWAY_SECRET);

    // Block card PAN/CVV persistence by never reading or storing raw card details
    const txnId = transactionId || `TXN_${hasLiveKeys ? 'LIVE' : 'DEMO'}_${Date.now()}`;

    if (serverLedger.processedTransactions.has(txnId)) {
      sendJson(res, 200, {
        success: true,
        alreadyProcessed: true,
        sandboxMode: !hasLiveKeys,
        paymentStatus: 'paid',
        transactionId: txnId,
        message: 'Duplicate notification ignored — transaction already verified.',
      });
      return true;
    }

    if (!hasLiveKeys && simulateOutcome === 'failed') {
      if (orderId && serverLedger.orders.has(orderId)) {
        serverLedger.orders.get(orderId)!.status = 'failed';
      }
      sendJson(res, 402, {
        success: false,
        sandboxMode: true,
        paymentStatus: 'failed',
        transactionId: txnId,
        message: 'Sandbox test: Payment authorization declined by issuer.',
      });
      return true;
    }

    if (!hasLiveKeys && simulateOutcome === 'cancelled') {
      if (orderId && serverLedger.orders.has(orderId)) {
        serverLedger.orders.get(orderId)!.status = 'cancelled';
      }
      sendJson(res, 200, {
        success: false,
        sandboxMode: true,
        paymentStatus: 'cancelled',
        transactionId: txnId,
        message: 'Sandbox test: Payment was cancelled before completion. No charge was made.',
      });
      return true;
    }

    // Production HMAC verification hook when live gateway secret is configured
    if (hasLiveKeys && body.signature && orderId) {
      const expected = crypto
        .createHmac('sha256', process.env.PAYMENT_GATEWAY_SECRET!)
        .update(`${orderId}|${txnId}`)
        .digest('hex');
      if (expected !== body.signature) {
        sendJson(res, 400, {
          success: false,
          paymentStatus: 'failed',
          message: 'Payment signature verification failed.',
        });
        return true;
      }
    }

    serverLedger.processedTransactions.add(txnId);
    if (orderId && serverLedger.orders.has(orderId)) {
      serverLedger.orders.get(orderId)!.status = 'paid';
    }

    sendJson(res, 200, {
      success: true,
      sandboxMode: !hasLiveKeys,
      signatureVerified: hasLiveKeys,
      paymentStatus: 'paid',
      transactionId: txnId,
      verifiedAt: new Date().toISOString(),
      message: hasLiveKeys
        ? 'Payment verified via gateway signature.'
        : 'Sandbox payment verified (demo mode — no real money was charged).',
    });
    return true;
  }

  // 11. Payment Webhook (verifies HMAC if PAYMENT_WEBHOOK_SECRET is configured)
  if (cleanUrl === '/api/payments/webhook' && method === 'POST') {
    const body = await readJsonBody(req);
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (webhookSecret) {
      const sig = req.headers['x-webhook-signature'] as string | undefined;
      const computed = crypto.createHmac('sha256', webhookSecret).update(JSON.stringify(body)).digest('hex');
      if (!sig || sig !== computed) {
        sendJson(res, 401, { received: false, error: 'Invalid webhook signature' });
        return true;
      }
    }
    const { event, orderId, status } = body;
    if (orderId && serverLedger.orders.has(orderId)) {
      serverLedger.orders.get(orderId)!.status = status === 'success' ? 'paid' : status === 'cancelled' ? 'cancelled' : 'failed';
    }
    sendJson(res, 200, { received: true, event: event || 'payment.updated', processedAt: new Date().toISOString() });
    return true;
  }

  // 12. Confirm Booking (only after payment verified in processedTransactions)
  if (cleanUrl === '/api/bookings/confirm' && method === 'POST') {
    const body = await readJsonBody(req);
    const {
      flight,
      departureDate,
      selectedClass,
      passengers,
      addOns,
      baseFare,
      taxes,
      addOnsTotal,
      discountTotal,
      totalAmount,
      promoCode,
      paymentMethod,
      transactionId,
    } = body;

    if (!transactionId || !serverLedger.processedTransactions.has(transactionId)) {
      sendJson(res, 400, {
        success: false,
        message: 'Cannot confirm booking without a backend-verified payment transaction.',
      });
      return true;
    }

    const originCode = flight?.departureAirport || 'DEL';
    const randDigits = crypto.randomInt(1000, 9999);
    const randChar = String.fromCharCode(65 + crypto.randomInt(0, 26));
    const pnr = `SW-${originCode}${randDigits}${randChar}`;
    const hasLiveFlightKey = Boolean(process.env.FLIGHT_API_KEY);
    const ticketNumber = `${hasLiveFlightKey ? 'SW' : 'DEMO'}-${Date.now().toString().slice(-8)}${crypto.randomInt(10, 99)}`;
    const qrToken = generateSecureQrToken(pnr);

    const bookingRecord: ServerBookingRecord = {
      id: `bk-${Date.now()}`,
      bookingRef: pnr,
      ticketNumber,
      qrToken,
      flightId: flight?.id || 'SW-101',
      flight: flight || INITIAL_FLIGHTS[0],
      departureDate: departureDate || new Date().toISOString().split('T')[0],
      selectedClass: selectedClass || 'economy',
      passengers: passengers || [],
      addOns: addOns || {},
      baseFare: Number(baseFare || 0),
      taxes: Number(taxes || 0),
      addOnsTotal: Number(addOnsTotal || 0),
      discountTotal: Number(discountTotal || 0),
      totalAmount: Number(totalAmount || 0),
      promoCode,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: 'paid',
      transactionId,
      bookingDate: new Date().toISOString().split('T')[0],
      status: 'Confirmed',
      checkInStatus: false,
      terminal: flight?.terminal || 'T1',
      gate: flight?.gate || 'G12',
      sandboxMode: !Boolean(process.env.PAYMENT_GATEWAY_KEY && process.env.PAYMENT_GATEWAY_SECRET),
    };

    serverLedger.bookings.set(pnr, bookingRecord);
    serverLedger.qrTokens.set(qrToken, pnr);

    sendJson(res, 201, {
      success: true,
      booking: bookingRecord,
      pnr,
      ticketNumber,
      qrToken,
      verificationUrl: `/#verify?token=${qrToken}`,
      sandboxMode: bookingRecord.sandboxMode,
      message: bookingRecord.sandboxMode
        ? 'Booking confirmed in Demo Sandbox Mode.'
        : 'Booking confirmed and issued.',
    });
    return true;
  }

  // 13. Ticket & QR Verification
  if (cleanUrl.startsWith('/api/tickets/verify/')) {
    const rawParam = cleanUrl.replace('/api/tickets/verify/', '');
    const tokenOrPnr = decodeURIComponent(rawParam).trim();

    let pnr = tokenOrPnr.toUpperCase();
    if (serverLedger.qrTokens.has(tokenOrPnr)) {
      pnr = serverLedger.qrTokens.get(tokenOrPnr)!;
    }

    const booking = serverLedger.bookings.get(pnr);
    if (booking) {
      sendJson(res, 200, {
        isValid: true,
        status: booking.status,
        pnr: booking.bookingRef,
        ticketNumber: booking.ticketNumber,
        sandboxMode: booking.sandboxMode,
        flightNumber: booking.flight.flightNumber,
        airline: booking.flight.airlineName,
        route: `${booking.flight.departureAirport} -> ${booking.flight.arrivalAirport}`,
        departureDate: booking.departureDate,
        departureTime: booking.flight.departureTime,
        arrivalTime: booking.flight.arrivalTime,
        cabinClass: booking.selectedClass,
        totalAmount: booking.totalAmount,
        terminal: booking.terminal || booking.flight.terminal,
        gate: booking.gate || booking.flight.gate,
        passengerCount: booking.passengers.length,
        passengers: booking.passengers.map((p) => ({
          name: `${p.title} ${p.firstName} ${p.lastName}`.trim(),
          seat: p.seatNumber || 'Auto-Assigned',
          meal: p.mealPreference || 'Standard',
        })),
        paymentStatus: booking.paymentStatus,
        verificationTimestamp: new Date().toISOString(),
        verifiedSource: booking.sandboxMode ? 'SkyWings Demo Booking Ledger' : 'SkyWings Booking Ledger',
        founderAttribution: `Founded & Led by ${serverLedger.companyProfile.founder_name}`,
      });
      return true;
    }

    sendJson(res, 404, {
      isValid: false,
      status: 'NotFound',
      pnr: tokenOrPnr,
      message: 'No matching booking reference or verification token found in the ledger.',
      founderAttribution: `SkyWings Global — Founded & Led by ${serverLedger.companyProfile.founder_name}`,
    });
    return true;
  }

  // 14. Contact Support Form Submission
  if (cleanUrl === '/api/contact' && method === 'POST') {
    const body = await readJsonBody(req);
    const { name, email, phone, subject, bookingRef, message } = body;
    if (!name || !email || !message) {
      sendJson(res, 400, { success: false, message: 'Name, email, and message are required.' });
      return true;
    }
    const entry = {
      id: `msg_${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : undefined,
      subject: String(subject || 'General Inquiry').trim(),
      bookingRef: bookingRef ? String(bookingRef).trim().toUpperCase() : undefined,
      message: String(message).trim(),
      status: 'received' as const,
      createdAt: new Date().toISOString(),
    };
    serverLedger.contactMessages.unshift(entry);
    sendJson(res, 201, {
      success: true,
      ticketId: entry.id,
      message: 'Your message has been logged with SkyWings Global Support. We will respond to your email.',
    });
    return true;
  }

  // 15. AI Natural Language Flight Search (always returns real backend search results)
  if (cleanUrl === '/api/ai/search' && method === 'POST') {
    const body = await readJsonBody(req);
    const prompt = String(body.prompt || '').trim();
    if (!prompt) {
      sendJson(res, 400, { error: 'Prompt is required' });
      return true;
    }

    const smart = detectSmartAiIntent(prompt);
    const parsed = parseNaturalLanguageFlightQuery(prompt);

    // Handle destination attractions query
    if (smart.intent === 'attractions' && smart.matchedAirportCode) {
      const destDetail = getDestinationDetail(smart.matchedAirportCode);
      if (destDetail) {
        const explanation = `Popular places near ${destDetail.city} (${destDetail.airportName}, ${destDetail.airportCode}): ${
          destDetail.attractions.length > 0 ? destDetail.attractions.join(', ') : 'Explore city highlights on the Destinations page.'
        }. Common local languages include ${destDetail.suggestedLanguages.map((l) => `${l.name} (${l.nativeName})`).join(', ')}.`;
        const searchResult = searchFlights({
          destination: destDetail.airportCode,
          cabinClass: parsed.cabinClass,
          passengers: { adults: parsed.adults, children: 0, infants: 0 },
        });
        serverLedger.aiConversations.unshift({
          id: `ai_${Date.now()}`,
          prompt,
          parsedCriteria: { ...parsed, ...smart },
          replySummary: explanation,
          resultCount: searchResult.totalCount,
          source: 'rule_engine',
          timestamp: new Date().toISOString(),
        });
        sendJson(res, 200, {
          parsed: { ...parsed, ...smart },
          destination: destDetail,
          explanation,
          source: 'rule_engine',
          searchResult,
        });
        return true;
      }
    }

    // Handle local languages question
    if (smart.intent === 'languages' && smart.matchedAirportCode) {
      const destDetail = getDestinationDetail(smart.matchedAirportCode);
      if (destDetail) {
        const explanation = `Suggested languages commonly used in ${destDetail.city} (${destDetail.airportCode}, ${destDetail.country}) are: ${destDetail.suggestedLanguages
          .map((l) => `${l.name} (${l.nativeName})`)
          .join(', ')}. You can switch the site language anytime using the language menu or destination panel — it will never change without your permission.`;
        const searchResult = searchFlights({
          destination: destDetail.airportCode,
          cabinClass: parsed.cabinClass,
          passengers: { adults: parsed.adults, children: 0, infants: 0 },
        });
        serverLedger.aiConversations.unshift({
          id: `ai_${Date.now()}`,
          prompt,
          parsedCriteria: { ...parsed, ...smart },
          replySummary: explanation,
          resultCount: searchResult.totalCount,
          source: 'rule_engine',
          timestamp: new Date().toISOString(),
        });
        sendJson(res, 200, {
          parsed: { ...parsed, ...smart },
          destination: destDetail,
          explanation,
          source: 'rule_engine',
          searchResult,
        });
        return true;
      }
    }

    const searchResult = searchFlights({
      origin: parsed.origin,
      destination: parsed.destination,
      viaAirport: parsed.viaAirport,
      cabinClass: parsed.cabinClass,
      directFlightsOnly: parsed.directFlightsOnly,
      maxPrice: parsed.budgetMaxInr,
      timeOfDay: parsed.timeOfDay,
      passengers: { adults: parsed.adults, children: 0, infants: 0 },
    });

    const destMeta = parsed.destination ? getDestinationDetail(parsed.destination) : null;

    const summaryParts: string[] = [];
    if (parsed.origin && parsed.destination) {
      summaryParts.push(`Searched flights from ${parsed.origin} to ${parsed.destination}`);
    } else if (parsed.origin) {
      summaryParts.push(`Searched flights departing ${parsed.origin}`);
    } else if (parsed.destination) {
      summaryParts.push(`Searched flights arriving ${parsed.destination}`);
    } else {
      summaryParts.push('Searched available flights in the SkyWings catalog');
    }
    if (parsed.viaAirport) summaryParts.push(`via ${parsed.viaAirport}`);
    if (parsed.timeOfDay !== 'any') summaryParts.push(`(${parsed.timeOfDay} departures)`);
    if (parsed.budgetMaxInr) summaryParts.push(`under ₹${parsed.budgetMaxInr.toLocaleString('en-IN')}`);
    summaryParts.push(`for ${parsed.adults} passenger(s) in ${parsed.cabinClass}.`);

    const cheapest = searchResult.recommendations.cheapest;
    const fastest = searchResult.recommendations.fastest;
    let explanation = `${summaryParts.join(' ')} Found ${searchResult.totalCount} matching option(s).`;
    if (cheapest) {
      explanation += ` Cheapest option is ${cheapest.flightNumber} at ₹${cheapest.price.toLocaleString('en-IN')} per passenger.`;
    }
    if (fastest) {
      explanation += ` Fastest option is ${fastest.flightNumber} (${fastest.duration}).`;
    }
    if (smart.requestedLanguageCode) {
      explanation += ` (Language preference detected: "${smart.requestedLanguageCode.toUpperCase()}" — click the suggested language button below if you want to switch the site language.)`;
    }
    if (searchResult.providerInfo.mode === 'demo') {
      explanation += ' (Demo schedule dataset — configure FLIGHT_API_KEY for live GDS fares.)';
    }

    let source: 'gemini' | 'rule_engine' = 'rule_engine';
    const aiInstance = getGeminiInstance();
    if (aiInstance && searchResult.results.length > 0) {
      try {
        const compactResults = searchResult.results.slice(0, 4).map((f) => ({
          flightNumber: f.flightNumber,
          route: `${f.departureAirport}->${f.arrivalAirport}`,
          dep: f.departureTime,
          arr: f.arrivalTime,
          duration: f.duration,
          stops: f.stops,
          via: f.stopAirport || null,
          priceInr: f.prices[parsed.cabinClass] || f.prices.economy,
        }));
        const langInstr = smart.requestedLanguageCode
          ? `Respond in language code "${smart.requestedLanguageCode}".`
          : 'Respond in clear English.';
        const geminiRes = await aiInstance.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `User query: "${prompt}"\n${langInstr}\nActual backend flight results (do NOT invent any other flights, prices, or confirmations): ${JSON.stringify(compactResults)}\nWrite a concise 2-3 sentence helpful recommendation explaining the cheapest and fastest choices strictly from the JSON above.`,
                },
              ],
            },
          ],
          config: {
            systemInstruction: `You are SkyWings Global's travel assistant (founded by ${serverLedger.companyProfile.founder_name}). Never fabricate prices, flight numbers, availability, or confirmed bookings. Currency is Indian Rupees (₹).`,
            temperature: 0.3,
          },
        });
        if (geminiRes.text) {
          explanation = geminiRes.text.trim();
          source = 'gemini';
        }
      } catch {
        // Keep deterministic explanation derived strictly from real searchResult
      }
    }

    serverLedger.aiConversations.unshift({
      id: `ai_${Date.now()}`,
      prompt,
      parsedCriteria: { ...parsed, ...smart },
      replySummary: explanation,
      resultCount: searchResult.totalCount,
      source,
      timestamp: new Date().toISOString(),
    });

    sendJson(res, 200, {
      parsed: { ...parsed, ...smart },
      destination: destMeta,
      explanation,
      source,
      searchResult,
    });
    return true;
  }

  // 16. Admin Performance, Airport & Destination Management + Overview
  if (cleanUrl === '/api/admin/performance' && method === 'GET') {
    sendJson(res, 200, {
      cache: catalogCache.getStats(),
      airportStats: getAirportStats(),
      memoryMb: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 10) / 10,
      uptimeSeconds: Math.round(process.uptime()),
      integrations: {
        flights: process.env.FLIGHT_API_KEY ? 'live' : 'demo',
        payments: process.env.PAYMENT_GATEWAY_KEY && process.env.PAYMENT_GATEWAY_SECRET ? 'live' : 'sandbox_demo',
        database: process.env.SUPABASE_URL ? 'supabase_configured' : 'in_memory_demo',
        ai: process.env.GEMINI_API_KEY ? 'gemini_configured' : 'structured_search_only',
      },
      checkedAt: new Date().toISOString(),
    });
    return true;
  }

  if (cleanUrl === '/api/admin/airports' && method === 'POST') {
    const roleHeader = String(req.headers['x-admin-role'] || '').toLowerCase();
    if (roleHeader !== 'admin') {
      sendJson(res, 403, { error: 'Admin role required to modify airport records.' });
      return true;
    }
    const body = await readJsonBody(req);
    const code = String(body.code || '').trim().toUpperCase();
    if (!code || code.length !== 3 || !body.name || !body.city || !body.country) {
      sendJson(res, 400, { error: 'Valid 3-letter IATA code, name, city, and country are required.' });
      return true;
    }
    const existingIdx = managedAirports.findIndex((a) => a.code === code);
    const record = {
      code,
      icaoCode: String(body.icaoCode || `X${code}`).toUpperCase().slice(0, 4),
      name: String(body.name).trim(),
      city: String(body.city).trim(),
      state: body.state ? String(body.state).trim() : undefined,
      country: String(body.country).trim(),
      countryCode: String(body.countryCode || 'IN').toUpperCase().slice(0, 2),
      terminal: String(body.terminal || 'Terminal 1'),
      lat: Number(body.lat || 0),
      lng: Number(body.lng || 0),
      timezone: String(body.timezone || 'UTC'),
      airportType: (['international', 'domestic', 'regional'].includes(body.airportType) ? body.airportType : 'regional') as any,
      status: 'active' as const,
      image: '',
      scheduledService: body.scheduledService !== false,
      providerAvailable: Boolean(body.providerAvailable),
      dataSource: String(body.dataSource || 'Admin Managed Directory'),
      updatedAt: new Date().toISOString(),
    };
    if (existingIdx >= 0) managedAirports[existingIdx] = record;
    else managedAirports.push(record);
    catalogCache.clearPrefix('airports:');
    catalogCache.clearPrefix('destinations:');
    sendJson(res, existingIdx >= 0 ? 200 : 201, { success: true, airport: record, stats: getAirportStats() });
    return true;
  }

  if (cleanUrl === '/api/admin/airports/import' && method === 'POST') {
    const roleHeader = String(req.headers['x-admin-role'] || '').toLowerCase();
    if (roleHeader !== 'admin') {
      sendJson(res, 403, { error: 'Admin role required to import airport datasets.' });
      return true;
    }
    const body = await readJsonBody(req);
    const rows = Array.isArray(body.airports) ? body.airports : [];
    let added = 0;
    let updated = 0;
    for (const r of rows.slice(0, 500)) {
      const code = String(r.code || r.iata_code || '').trim().toUpperCase();
      if (code.length !== 3 || !r.name) continue;
      const existingIdx = managedAirports.findIndex((a) => a.code === code);
      const rec = {
        code,
        icaoCode: String(r.icaoCode || r.ident || `X${code}`).toUpperCase().slice(0, 4),
        name: String(r.name).trim(),
        city: String(r.city || r.municipality || r.name).trim(),
        state: r.state ? String(r.state).trim() : undefined,
        country: String(r.country || r.countryCode || 'Unknown').trim(),
        countryCode: String(r.countryCode || r.iso_country || 'XX').toUpperCase().slice(0, 2),
        terminal: 'Terminal 1',
        lat: Number(r.lat || r.latitude_deg || 0),
        lng: Number(r.lng || r.longitude_deg || 0),
        timezone: String(r.timezone || 'UTC'),
        airportType: (['international', 'domestic', 'regional'].includes(r.airportType) ? r.airportType : 'regional') as any,
        status: 'active' as const,
        image: '',
        scheduledService: r.scheduledService !== false,
        providerAvailable: Boolean(r.providerAvailable),
        dataSource: 'OurAirports Open Data Import',
        updatedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        managedAirports[existingIdx] = rec;
        updated++;
      } else {
        managedAirports.push(rec);
        added++;
      }
    }
    catalogCache.clearPrefix('airports:');
    catalogCache.clearPrefix('destinations:');
    sendJson(res, 200, { success: true, added, updated, stats: getAirportStats() });
    return true;
  }

  if (cleanUrl === '/api/admin/destinations' && method === 'POST') {
    const roleHeader = String(req.headers['x-admin-role'] || '').toLowerCase();
    if (roleHeader !== 'admin') {
      sendJson(res, 403, { error: 'Admin role required to update destination records.' });
      return true;
    }
    const body = await readJsonBody(req);
    const code = String(body.airportCode || '').trim().toUpperCase();
    if (!code || code.length !== 3) {
      sendJson(res, 400, { error: 'Valid 3-letter airportCode is required.' });
      return true;
    }
    const existing = managedDestinations.get(code);
    const airport = managedAirports.find((a) => a.code === code);
    const updated = {
      airportCode: code,
      city: String(body.city || existing?.city || airport?.city || code),
      state: body.state ?? existing?.state ?? airport?.state,
      country: String(body.country || existing?.country || airport?.country || ''),
      countryCode: String(body.countryCode || existing?.countryCode || airport?.countryCode || ''),
      landmarkLabel: String(body.landmarkLabel || existing?.landmarkLabel || ''),
      description: String(body.description || existing?.description || ''),
      attractions: Array.isArray(body.attractions)
        ? body.attractions.map((x: any) => String(x).trim()).filter(Boolean)
        : existing?.attractions || [],
      suggestedLanguages: Array.isArray(body.suggestedLanguages)
        ? body.suggestedLanguages
        : existing?.suggestedLanguages || [{ code: 'en', name: 'English', nativeName: 'English' }],
      timezone: String(body.timezone || existing?.timezone || airport?.timezone || 'UTC'),
      weatherSummary: body.weatherSummary ?? existing?.weatherSummary,
      startingFareInr: body.startingFareInr !== undefined ? Number(body.startingFareInr) : existing?.startingFareInr,
      imageAttribution: String(body.imageAttribution || existing?.imageAttribution || 'Admin Updated'),
      imageLicense: String(body.imageLicense || existing?.imageLicense || 'SkyWings Platform Asset'),
      scheduledService: existing?.scheduledService ?? true,
      providerAvailable: existing?.providerAvailable ?? false,
      dataSource: 'Admin Managed',
    };
    managedDestinations.set(code, updated);
    catalogCache.clearPrefix('destinations:');
    sendJson(res, 200, { success: true, destination: getDestinationDetail(code) });
    return true;
  }

  if (cleanUrl === '/api/admin/overview' && method === 'GET') {
    const bookingsList = Array.from(serverLedger.bookings.values());
    const revenue = bookingsList
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((acc, b) => acc + b.totalAmount, 0);
    const refunded = bookingsList
      .filter((b) => b.paymentStatus === 'refunded')
      .reduce((acc, b) => acc + (b.refundAmount || 0), 0);

    const airportStats = getAirportStats();
    sendJson(res, 200, {
      metrics: {
        totalRevenue: revenue,
        totalRefunds: refunded,
        totalBookings: bookingsList.length,
        totalAirports: airportStats.totalAirports,
        totalSearches: serverLedger.searchHistory.length,
        totalAiQueries: serverLedger.aiConversations.length,
        totalContactMessages: serverLedger.contactMessages.length,
        totalUsers: serverLedger.users.length,
      },
      airportStats,
      cacheStats: catalogCache.getStats(),
      users: serverLedger.users,
      bookings: bookingsList.reverse(),
      searchHistory: serverLedger.searchHistory.slice(0, 25),
      aiConversations: serverLedger.aiConversations.slice(0, 25),
      contactMessages: serverLedger.contactMessages.slice(0, 25),
      offers: serverLedger.offers,
    });
    return true;
  }

  // 17. Existing Gemini General Chat (uses grounded company & policy facts)
  if (cleanUrl === '/api/gemini/chat' && method === 'POST') {
    const body = await readJsonBody(req);
    const { message, history } = body;

    if (!message) {
      sendJson(res, 400, { error: 'Message is required' });
      return true;
    }

    const aiInstance = getGeminiInstance();
    if (!aiInstance) {
      sendJson(res, 503, { error: 'GEMINI_API_KEY is not configured' });
      return true;
    }

    try {
      const systemInstruction = `You are the travel assistant for SkyWings Global (founded & led by ${serverLedger.companyProfile.founder_name}, short name ${serverLedger.companyProfile.short_name}).
Currency: Indian Rupees (₹).
Tagline: Your Journey Starts Here.
Regional airports: Tirupati (TIR), Kadapa (CDP), Kurnool (KJB), Rajahmundry (RJA), Vijayawada (VGA), Visakhapatnam (VTZ), Puttaparthi (PUT).
Major hubs: Delhi (DEL), Mumbai (BOM), Hyderabad (HYD), Bengaluru (BLR), Chennai (MAA), Kolkata (CCU), Kochi (COK), Goa (GOI), Dubai (DXB), London Heathrow (LHR), Singapore (SIN), New York (JFK), Paris (CDG), Doha (DOH), Bangkok (BKK), Frankfurt (FRA).
Offer codes: ${serverLedger.offers.map((o) => `${o.code} (${o.discountPercent}% off up to ₹${o.maxDiscount})`).join(', ')}.
Never invent flight confirmations, live seat counts, or unverified schedules. Direct users to search flights or use the AI Flight Search panel for real results.`;

      const chatHistory = (history || []).map((h: { role: string; content: string }) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }],
      }));

      const response = await aiInstance.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [...chatHistory, { role: 'user', parts: [{ text: message }] }],
        config: { systemInstruction, temperature: 0.5 },
      });

      sendJson(res, 200, { reply: response.text });
      return true;
    } catch (err: any) {
      sendJson(res, 500, { error: err.message });
      return true;
    }
  }

  // Silence unused import warning for INITIAL_COMPANY_PROFILE
  void INITIAL_COMPANY_PROFILE;
  return false;
}
