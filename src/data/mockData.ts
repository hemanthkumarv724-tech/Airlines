import { Airport, CabinClass, CompanyProfile, CustomerReview, Destination, Flight, LoyaltyTier, Offer, Seat, TravelGuide, UserProfile } from '../types';

export const CLASS_BENEFITS: Record<CabinClass, { name: string; tagline: string; features: string[] }> = {
  economy: {
    name: 'Economy Class',
    tagline: 'Comfortable & reliable flying with complimentary warm gourmet catering.',
    features: [
      '15 kg check-in baggage + 7 kg cabin bag (Domestic) / 23 kg (Intl)',
      'Complimentary hot multi-course Indian & Continental meals',
      'Starlink in-flight WiFi & 1,000+ entertainment channels on seatback 4K',
      'Ergonomic seats with adjustable headrests & USB-C fast charging'
    ]
  },
  premiumEconomy: {
    name: 'Premium Economy',
    tagline: 'Extra personal space, 38-inch pitch legroom, and priority boarding.',
    features: [
      '20 kg check-in baggage + 10 kg cabin bag (Domestic) / 30 kg (Intl)',
      'Extra 38" pitch legroom with calf-rest and power outlets',
      'Curated dining menu with complimentary premium beverage selection',
      'Dedicated check-in counter and priority baggage handling'
    ]
  },
  business: {
    name: 'Business Class',
    tagline: '180° Lie-flat suites, airport SkyLounge access, and fine champagne.',
    features: [
      '35 kg check-in baggage + 12 kg cabin bag (Domestic) / 40 kg (Intl)',
      '180° Lie-flat bedding with luxury duvet & amenity kit',
      'SkyLounge access across all domestic & international hub terminals',
      'Chef-curated 4-course gourmet dining with fine French wines & mocktails'
    ]
  },
  firstClass: {
    name: 'First Class Royal Suite',
    tagline: 'Enclosed private suites, personal butler service, and Imperial caviar.',
    features: [
      '50 kg VIP check-in baggage + 15 kg cabin bag',
      'Fully enclosed private suite with sliding door & turn-down mattress',
      'Dom Pérignon champagne, Imperial caviar service & bespoke dine-on-demand',
      'Chauffeured luxury limousine airport transfers & private VIP concierges'
    ]
  }
};

export const AIRPORTS: Airport[] = [
  // Andhra Pradesh & Regional Airports
  {
    code: 'TIR',
    icaoCode: 'VOTP',
    city: 'Tirupati',
    state: 'Andhra Pradesh',
    name: 'Tirupati International Airport (Renigunta)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Integrated Terminal T1 (Garuda)',
    terminalsList: ['T1 Integrated'],
    lat: 13.6325,
    lng: 79.5436,
    timezone: 'Asia/Kolkata',
    airportType: 'regional',
    status: 'active',
    elevationFt: 350,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 31, condition: 'Sunny Temple Breeze', humidity: 55, windKmh: 10 }
  },
  {
    code: 'CDP',
    icaoCode: 'VOCP',
    city: 'Kadapa',
    state: 'Andhra Pradesh',
    name: 'Kadapa Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Main Terminal T1',
    terminalsList: ['T1 Domestic'],
    lat: 14.5100,
    lng: 78.7728,
    timezone: 'Asia/Kolkata',
    airportType: 'regional',
    status: 'active',
    elevationFt: 430,
    image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 33, condition: 'Clear Sky', humidity: 45, windKmh: 12 }
  },
  {
    code: 'KJB',
    icaoCode: 'VOKN',
    city: 'Kurnool',
    state: 'Andhra Pradesh',
    name: 'Uyyalawada Narasimha Reddy Airport (Orvakal)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Main Passenger Terminal',
    terminalsList: ['T1 Domestic'],
    lat: 15.7139,
    lng: 78.1883,
    timezone: 'Asia/Kolkata',
    airportType: 'regional',
    status: 'active',
    elevationFt: 1100,
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 32, condition: 'Sunny & Fair', humidity: 40, windKmh: 14 }
  },
  {
    code: 'RJA',
    icaoCode: 'VORY',
    city: 'Rajahmundry',
    state: 'Andhra Pradesh',
    name: 'Rajahmundry Airport (Madhurapudi)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'New Passenger Terminal',
    terminalsList: ['T1 Domestic'],
    lat: 17.1106,
    lng: 81.8183,
    timezone: 'Asia/Kolkata',
    airportType: 'regional',
    status: 'active',
    elevationFt: 151,
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 30, condition: 'Godavari Breeze', humidity: 68, windKmh: 11 }
  },
  {
    code: 'VTZ',
    icaoCode: 'VOVZ',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    name: 'Visakhapatnam International Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Integrated Terminal T1 / T2',
    terminalsList: ['T1 Domestic', 'T2 International'],
    lat: 17.7212,
    lng: 83.2245,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 16,
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 29, condition: 'Coastal Fair', humidity: 74, windKmh: 16 }
  },
  {
    code: 'VGA',
    icaoCode: 'VOBZ',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    name: 'Vijayawada International Airport (Gannavaram)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'New Integrated Terminal',
    terminalsList: ['T1 Domestic', 'T2 International'],
    lat: 16.5303,
    lng: 80.7967,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 82,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 31, condition: 'Warm & Fair', humidity: 62, windKmh: 13 }
  },
  {
    code: 'PUT',
    icaoCode: 'VOPN',
    city: 'Puttaparthi',
    state: 'Andhra Pradesh',
    name: 'Sri Sathya Sai Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'VIP / Executive Terminal',
    terminalsList: ['T1 Executive'],
    lat: 14.1481,
    lng: 77.7917,
    timezone: 'Asia/Kolkata',
    airportType: 'regional',
    status: 'active',
    elevationFt: 1560,
    image: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 27, condition: 'Peaceful Skies', humidity: 50, windKmh: 9 }
  },

  // Major Indian Metro & International Hubs
  {
    code: 'DEL',
    icaoCode: 'VIDP',
    city: 'Delhi',
    state: 'Delhi NCR',
    name: 'Indira Gandhi International Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T3 International & Domestic Flagship',
    terminalsList: ['T1 Low-Cost', 'T2 Domestic', 'T3 World Flagship'],
    lat: 28.5562,
    lng: 77.1000,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 777,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 31, condition: 'Clear Sky', humidity: 48, windKmh: 12 }
  },
  {
    code: 'BOM',
    icaoCode: 'VABB',
    city: 'Mumbai',
    state: 'Maharashtra',
    name: 'Chhatrapati Shivaji Maharaj International Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T2 World Architectural Hub',
    terminalsList: ['T1 Domestic', 'T2 Integrated World Hub'],
    lat: 19.0896,
    lng: 72.8656,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 39,
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 29, condition: 'Sea Breeze', humidity: 76, windKmh: 18 }
  },
  {
    code: 'HYD',
    icaoCode: 'VOHS',
    city: 'Hyderabad',
    state: 'Telangana',
    name: 'Rajiv Gandhi International Airport (Shamshabad)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Main Integrated Terminal T1',
    terminalsList: ['T1 Main Integrated'],
    lat: 17.2403,
    lng: 78.4294,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 2024,
    image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 28, condition: 'Pleasant & Sunny', humidity: 55, windKmh: 14 }
  },
  {
    code: 'BLR',
    icaoCode: 'VOBL',
    city: 'Bengaluru',
    state: 'Karnataka',
    name: 'Kempegowda International Airport (Garden Terminal)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T2 Garden Terminal in a Garden',
    terminalsList: ['T1 Domestic', 'T2 Garden International'],
    lat: 13.1986,
    lng: 77.7066,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 3000,
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 24, condition: 'Pleasant Mild', humidity: 60, windKmh: 10 }
  },
  {
    code: 'MAA',
    icaoCode: 'VOMM',
    city: 'Chennai',
    state: 'Tamil Nadu',
    name: 'Chennai International Airport (Meenambakkam)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T2 Integrated International / T1 Domestic',
    terminalsList: ['T1 Domestic', 'T2 International', 'T4 Domestic'],
    lat: 12.9941,
    lng: 80.1709,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 52,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 32, condition: 'Partly Cloudy', humidity: 72, windKmh: 16 }
  },
  {
    code: 'CCU',
    icaoCode: 'VECC',
    city: 'Kolkata',
    state: 'West Bengal',
    name: 'Netaji Subhash Chandra Bose International Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'Integrated Terminal 2',
    terminalsList: ['T2 Integrated'],
    lat: 22.6547,
    lng: 88.4467,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 16,
    image: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 30, condition: 'Hazy Sun', humidity: 68, windKmh: 11 }
  },
  {
    code: 'COK',
    icaoCode: 'VOCI',
    city: 'Kochi',
    state: 'Kerala',
    name: 'Cochin International Airport (Solar Powered)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T3 International Royal / T1 Domestic',
    terminalsList: ['T1 Domestic', 'T3 International'],
    lat: 10.1556,
    lng: 76.3914,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 30,
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 28, condition: 'Tropical Rain Fair', humidity: 80, windKmh: 12 }
  },
  {
    code: 'GOI',
    icaoCode: 'VOGO',
    city: 'Goa',
    state: 'Goa',
    name: 'Manohar International Airport (Mopa / Dabolim)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T1 Seaside Gate',
    terminalsList: ['T1 Passenger'],
    lat: 15.3808,
    lng: 73.8313,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 184,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 29, condition: 'Sunny Beach', humidity: 70, windKmh: 15 }
  },
  {
    code: 'AMD',
    icaoCode: 'VAAH',
    city: 'Ahmedabad',
    state: 'Gujarat',
    name: 'Sardar Vallabhbhai Patel International Airport',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T2 International / T1 Domestic',
    terminalsList: ['T1 Domestic', 'T2 International'],
    lat: 23.0772,
    lng: 72.6347,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 189,
    image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 34, condition: 'Hot & Clear', humidity: 38, windKmh: 10 }
  },
  {
    code: 'JAI',
    icaoCode: 'VIJP',
    city: 'Jaipur',
    state: 'Rajasthan',
    name: 'Jaipur International Airport (Sanganer)',
    country: 'India',
    countryCode: 'IN',
    terminal: 'T2 Heritage Gate',
    terminalsList: ['T2 Integrated'],
    lat: 26.8242,
    lng: 75.8122,
    timezone: 'Asia/Kolkata',
    airportType: 'international',
    status: 'active',
    elevationFt: 1263,
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 33, condition: 'Sunny Desert Sky', humidity: 35, windKmh: 9 }
  },

  // Major Global & International Air Hubs
  {
    code: 'DXB',
    icaoCode: 'OMDB',
    city: 'Dubai',
    state: 'Emirate of Dubai',
    name: 'Dubai International Airport',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    terminal: 'T3 SkyWings & Emirates Concourse A/B',
    terminalsList: ['T1 Global', 'T2 Regional', 'T3 Royal Mega-Hub'],
    lat: 25.2532,
    lng: 55.3657,
    timezone: 'Asia/Dubai',
    airportType: 'international',
    status: 'active',
    elevationFt: 62,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 36, condition: 'Sunny Oasis', humidity: 40, windKmh: 20 }
  },
  {
    code: 'DOH',
    icaoCode: 'OTHH',
    city: 'Doha',
    state: 'Ad-Dawhah',
    name: 'Hamad International Airport (The Orchard)',
    country: 'Qatar',
    countryCode: 'QA',
    terminal: 'Main Passenger Terminal',
    terminalsList: ['T1 Flagship'],
    lat: 25.2731,
    lng: 51.6081,
    timezone: 'Asia/Qatar',
    airportType: 'international',
    status: 'active',
    elevationFt: 13,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 35, condition: 'Clear Sky', humidity: 44, windKmh: 18 }
  },
  {
    code: 'LHR',
    icaoCode: 'EGLL',
    city: 'London',
    state: 'Greater London',
    name: 'London Heathrow Airport',
    country: 'United Kingdom',
    countryCode: 'GB',
    terminal: 'T2 The Queen’s Terminal / T5',
    terminalsList: ['T2 The Queen’s Terminal', 'T3', 'T4', 'T5'],
    lat: 51.4700,
    lng: -0.4543,
    timezone: 'Europe/London',
    airportType: 'international',
    status: 'active',
    elevationFt: 83,
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 18, condition: 'Light Cloud', humidity: 62, windKmh: 14 }
  },
  {
    code: 'LGW',
    icaoCode: 'EGKK',
    city: 'London',
    state: 'West Sussex',
    name: 'London Gatwick Airport',
    country: 'United Kingdom',
    countryCode: 'GB',
    terminal: 'North Terminal / South Terminal',
    terminalsList: ['North Terminal', 'South Terminal'],
    lat: 51.1537,
    lng: -0.1821,
    timezone: 'Europe/London',
    airportType: 'international',
    status: 'active',
    elevationFt: 202,
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 18, condition: 'Breezy Fair', humidity: 65, windKmh: 15 }
  },
  {
    code: 'CDG',
    icaoCode: 'LFPG',
    city: 'Paris',
    state: 'Île-de-France',
    name: 'Charles de Gaulle Airport (Roissy)',
    country: 'France',
    countryCode: 'FR',
    terminal: 'Terminal 2E Royal Concorde',
    terminalsList: ['T1', 'T2A-2G', 'T3'],
    lat: 49.0097,
    lng: 2.5479,
    timezone: 'Europe/Paris',
    airportType: 'international',
    status: 'active',
    elevationFt: 392,
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 20, condition: 'Sunny Elegance', humidity: 55, windKmh: 11 }
  },
  {
    code: 'JFK',
    icaoCode: 'KJFK',
    city: 'New York',
    state: 'New York',
    name: 'John F. Kennedy International Airport',
    country: 'United States',
    countryCode: 'US',
    terminal: 'Terminal 4 Global Flagship',
    terminalsList: ['T1', 'T4 Global', 'T5', 'T7', 'T8'],
    lat: 40.6413,
    lng: -73.7781,
    timezone: 'America/New_York',
    airportType: 'international',
    status: 'active',
    elevationFt: 13,
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 22, condition: 'Clear Sky', humidity: 50, windKmh: 15 }
  },
  {
    code: 'EWR',
    icaoCode: 'KEWR',
    city: 'New York',
    state: 'New Jersey',
    name: 'Newark Liberty International Airport',
    country: 'United States',
    countryCode: 'US',
    terminal: 'Terminal A New Wing / Terminal C',
    terminalsList: ['Terminal A', 'Terminal B', 'Terminal C'],
    lat: 40.6895,
    lng: -74.1745,
    timezone: 'America/New_York',
    airportType: 'international',
    status: 'active',
    elevationFt: 18,
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 21, condition: 'Fair & Sunny', humidity: 52, windKmh: 14 }
  },
  {
    code: 'SIN',
    icaoCode: 'WSSS',
    city: 'Singapore',
    state: 'Singapore',
    name: 'Singapore Changi Airport (Jewel & Canopy)',
    country: 'Singapore',
    countryCode: 'SG',
    terminal: 'T3 Jewel Gate / T2 Modern',
    terminalsList: ['T1', 'T2', 'T3 Jewel Flagship', 'T4'],
    lat: 1.3644,
    lng: 103.9915,
    timezone: 'Asia/Singapore',
    airportType: 'international',
    status: 'active',
    elevationFt: 22,
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 28, condition: 'Tropical Breeze', humidity: 82, windKmh: 8 }
  },
  {
    code: 'BKK',
    icaoCode: 'VTBS',
    city: 'Bangkok',
    state: 'Samut Prakan',
    name: 'Suvarnabhumi International Airport',
    country: 'Thailand',
    countryCode: 'TH',
    terminal: 'T1 Golden Wing & Concourse D',
    terminalsList: ['T1 Main Terminal', 'SAT-1 Satellite'],
    lat: 13.6900,
    lng: 100.7501,
    timezone: 'Asia/Bangkok',
    airportType: 'international',
    status: 'active',
    elevationFt: 5,
    image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 30, condition: 'Warm & Fair', humidity: 75, windKmh: 12 }
  },
  {
    code: 'HND',
    icaoCode: 'RJTT',
    city: 'Tokyo',
    state: 'Tokyo',
    name: 'Tokyo Haneda International Airport',
    country: 'Japan',
    countryCode: 'JP',
    terminal: 'Terminal 3 International Sky Lounge',
    terminalsList: ['T1 Domestic', 'T2 Domestic/Intl', 'T3 International'],
    lat: 35.5494,
    lng: 139.7798,
    timezone: 'Asia/Tokyo',
    airportType: 'international',
    status: 'active',
    elevationFt: 21,
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 23, condition: 'Clear Sky', humidity: 55, windKmh: 11 }
  },
  {
    code: 'FRA',
    icaoCode: 'EDDF',
    city: 'Frankfurt',
    state: 'Hesse',
    name: 'Frankfurt Airport (Flughafen Frankfurt)',
    country: 'Germany',
    countryCode: 'DE',
    terminal: 'Terminal 1 Concourse Z / Terminal 2',
    terminalsList: ['Terminal 1', 'Terminal 2'],
    lat: 50.0379,
    lng: 8.5622,
    timezone: 'Europe/Berlin',
    airportType: 'international',
    status: 'active',
    elevationFt: 364,
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 19, condition: 'Partly Cloudy', humidity: 58, windKmh: 13 }
  },
  {
    code: 'SYD',
    icaoCode: 'YSSY',
    city: 'Sydney',
    state: 'New South Wales',
    name: 'Sydney Kingsford Smith Airport',
    country: 'Australia',
    countryCode: 'AU',
    terminal: 'T1 International Flagship',
    terminalsList: ['T1 International', 'T2 Domestic', 'T3 Qantas'],
    lat: -33.9399,
    lng: 151.1753,
    timezone: 'Australia/Sydney',
    airportType: 'international',
    status: 'active',
    elevationFt: 21,
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80',
    weather: { temp: 20, condition: 'Harbour Breeze', humidity: 62, windKmh: 17 }
  }
];

// Calculate Haversine Distance between two coordinate points in Kilometers
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getAirportByCode(code: string): Airport | undefined {
  const cleaned = code.trim().toUpperCase();
  return AIRPORTS.find(
    a => a.code === cleaned || a.city.toUpperCase() === cleaned || a.icaoCode === cleaned
  );
}

export const INITIAL_FLIGHTS: Flight[] = [
  // 1. Regional to Hub & International Connecting Routes (e.g. Tirupati to Dubai via Hyderabad)
  {
    id: 'SW-821-DXB',
    flightNumber: 'SW 821 / SW 501',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'ATR 72-600 / Boeing 777-300ER',
    departureAirport: 'TIR',
    arrivalAirport: 'DXB',
    departureTime: '06:15',
    arrivalTime: '11:15',
    duration: '6h 30m',
    durationMinutes: 390,
    flyingTimeMinutes: 250,
    layoverTimeMinutes: 140,
    layoverDuration: '2h 20m in Hyderabad (HYD)',
    distanceKm: 2712,
    stops: 1,
    stopAirport: 'HYD',
    viaAirports: ['HYD'],
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Valid passport with 6-month validity required. UAE visa on arrival / e-visa required for Indian passport holders.',
    status: 'Scheduled',
    prices: {
      economy: 18450,
      premiumEconomy: 26900,
      business: 44500,
      firstClass: 79999
    },
    availableSeats: {
      economy: 28,
      premiumEconomy: 8,
      business: 6,
      firstClass: 2
    },
    terminal: 'T1 ➔ T3',
    gate: 'G04',
    baggageCarousel: 'D3',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true,
    segments: [
      {
        segmentNumber: 1,
        flightNumber: 'SW 821',
        aircraft: 'ATR 72-600 Royal Express',
        originAirport: 'TIR',
        destinationAirport: 'HYD',
        departureTime: '06:15',
        arrivalTime: '07:25',
        duration: '1h 10m',
        durationMinutes: 70,
        distanceKm: 512,
        terminal: 'T1',
        gate: 'G02',
        layoverAfterMinutes: 140
      },
      {
        segmentNumber: 2,
        flightNumber: 'SW 501',
        aircraft: 'Boeing 777-300ER Sovereign',
        originAirport: 'HYD',
        destinationAirport: 'DXB',
        departureTime: '09:45',
        arrivalTime: '11:15',
        duration: '4h 00m',
        durationMinutes: 240,
        distanceKm: 2200,
        terminal: 'T3',
        gate: 'H08'
      }
    ]
  },
  {
    id: 'SW-823-LHR',
    flightNumber: 'SW 823 / SW 601',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A320neo / Boeing 787-10',
    departureAirport: 'TIR',
    arrivalAirport: 'LHR',
    departureTime: '07:30',
    arrivalTime: '18:45',
    duration: '14h 45m',
    durationMinutes: 885,
    flyingTimeMinutes: 690,
    layoverTimeMinutes: 195,
    layoverDuration: '3h 15m in Delhi (DEL)',
    distanceKm: 7920,
    stops: 1,
    stopAirport: 'DEL',
    viaAirports: ['DEL'],
    isInternational: true,
    passportRequired: true,
    visaNotice: 'UK Standard Visitor Visa required before boarding.',
    status: 'Scheduled',
    prices: {
      economy: 42999,
      premiumEconomy: 61999,
      business: 114999,
      firstClass: 215000
    },
    availableSeats: {
      economy: 34,
      premiumEconomy: 12,
      business: 8,
      firstClass: 4
    },
    terminal: 'T1 ➔ T2 Queen’s Terminal',
    gate: 'G06',
    baggageCarousel: 'G9',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    segments: [
      {
        segmentNumber: 1,
        flightNumber: 'SW 823',
        aircraft: 'Airbus A320neo',
        originAirport: 'TIR',
        destinationAirport: 'DEL',
        departureTime: '07:30',
        arrivalTime: '10:00',
        duration: '2h 30m',
        durationMinutes: 150,
        distanceKm: 1750,
        terminal: 'T1',
        gate: 'G06',
        layoverAfterMinutes: 195
      },
      {
        segmentNumber: 2,
        flightNumber: 'SW 601',
        aircraft: 'Boeing 787-10 Royal Wing',
        originAirport: 'DEL',
        destinationAirport: 'LHR',
        departureTime: '13:15',
        arrivalTime: '18:45',
        duration: '9h 00m',
        durationMinutes: 540,
        distanceKm: 6170,
        terminal: 'T2',
        gate: 'F22'
      }
    ]
  },
  {
    id: 'SW-821-DIRECT',
    flightNumber: 'SW 821',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'ATR 72-600 Royal Express',
    departureAirport: 'TIR',
    arrivalAirport: 'HYD',
    departureTime: '06:15',
    arrivalTime: '07:25',
    duration: '1h 10m',
    durationMinutes: 70,
    distanceKm: 512,
    stops: 0,
    isInternational: false,
    status: 'Scheduled',
    prices: {
      economy: 3299,
      premiumEconomy: 4999,
      business: 7499,
      firstClass: 12999
    },
    availableSeats: {
      economy: 42,
      premiumEconomy: 10,
      business: 4,
      firstClass: 0
    },
    terminal: 'T1 Garuda Gate',
    gate: 'G02',
    baggageCarousel: 'B1',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-822-BOM',
    flightNumber: 'SW 822 / SW 101',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A320neo / Boeing 787-9',
    departureAirport: 'TIR',
    arrivalAirport: 'BOM',
    departureTime: '08:45',
    arrivalTime: '12:30',
    duration: '3h 45m',
    durationMinutes: 225,
    flyingTimeMinutes: 135,
    layoverTimeMinutes: 90,
    layoverDuration: '1h 30m in Hyderabad (HYD)',
    distanceKm: 940,
    stops: 1,
    stopAirport: 'HYD',
    viaAirports: ['HYD'],
    isInternational: false,
    status: 'Scheduled',
    prices: {
      economy: 5499,
      premiumEconomy: 7499,
      business: 11999,
      firstClass: 19999
    },
    availableSeats: {
      economy: 38,
      premiumEconomy: 12,
      business: 6,
      firstClass: 2
    },
    terminal: 'T1 ➔ T2 World Hub',
    gate: 'G03',
    baggageCarousel: 'B4',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-831-SIN',
    flightNumber: 'SW 831 / SW 801',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'ATR 72-600 / Airbus A350-900',
    departureAirport: 'CDP',
    arrivalAirport: 'SIN',
    departureTime: '06:45',
    arrivalTime: '17:30',
    duration: '8h 15m',
    durationMinutes: 495,
    flyingTimeMinutes: 345,
    layoverTimeMinutes: 150,
    layoverDuration: '2h 30m in Chennai (MAA)',
    distanceKm: 3450,
    stops: 1,
    stopAirport: 'MAA',
    viaAirports: ['MAA'],
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Singapore SG Arrival Card and valid passport required.',
    status: 'Scheduled',
    prices: {
      economy: 19800,
      premiumEconomy: 28500,
      business: 49999,
      firstClass: 88000
    },
    availableSeats: {
      economy: 24,
      premiumEconomy: 6,
      business: 4,
      firstClass: 2
    },
    terminal: 'T1 ➔ T3 Jewel',
    gate: 'G01',
    baggageCarousel: 'C2',
    daysOfOperation: [1, 3, 5]
  },
  {
    id: 'SW-851-JFK',
    flightNumber: 'SW 851 / SW 701',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A321neo / Boeing 777-300ER Imperial',
    departureAirport: 'VGA',
    arrivalAirport: 'JFK',
    departureTime: '19:00',
    arrivalTime: '07:15',
    duration: '21h 15m',
    durationMinutes: 1275,
    flyingTimeMinutes: 1040,
    layoverTimeMinutes: 235,
    layoverDuration: '3h 55m in Delhi (DEL)',
    distanceKm: 12980,
    stops: 1,
    stopAirport: 'DEL',
    viaAirports: ['DEL'],
    isInternational: true,
    passportRequired: true,
    visaNotice: 'US Non-Immigrant Visa (B1/B2/ESTA) required.',
    status: 'Scheduled',
    prices: {
      economy: 64999,
      premiumEconomy: 92000,
      business: 168000,
      firstClass: 310000
    },
    availableSeats: {
      economy: 50,
      premiumEconomy: 14,
      business: 8,
      firstClass: 4
    },
    terminal: 'T1 ➔ T4 Flagship',
    gate: 'A03',
    baggageCarousel: 'T4',
    daysOfOperation: [0, 2, 4, 6]
  },

  // 2. Direct Major Metro & International Hub Flights
  {
    id: 'SW-101',
    flightNumber: 'SW 101',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Boeing 787-9 Dreamliner',
    departureAirport: 'DEL',
    arrivalAirport: 'BOM',
    departureTime: '06:30',
    arrivalTime: '08:45',
    duration: '2h 15m',
    durationMinutes: 135,
    distanceKm: 1148,
    stops: 0,
    isInternational: false,
    status: 'On-Time',
    prices: {
      economy: 4999,
      premiumEconomy: 6999,
      business: 9999,
      firstClass: 19999
    },
    availableSeats: {
      economy: 42,
      premiumEconomy: 14,
      business: 8,
      firstClass: 4
    },
    terminal: 'T3',
    gate: 'G14',
    baggageCarousel: 'B4',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true
  },
  {
    id: 'SW-103',
    flightNumber: 'SW 103',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A350-900 XWB',
    departureAirport: 'DEL',
    arrivalAirport: 'BOM',
    departureTime: '17:45',
    arrivalTime: '20:00',
    duration: '2h 15m',
    durationMinutes: 135,
    distanceKm: 1148,
    stops: 0,
    isInternational: false,
    status: 'Scheduled',
    prices: {
      economy: 5299,
      premiumEconomy: 7299,
      business: 10499,
      firstClass: 20999
    },
    availableSeats: {
      economy: 28,
      premiumEconomy: 10,
      business: 6,
      firstClass: 2
    },
    terminal: 'T3',
    gate: 'G18',
    baggageCarousel: 'B7',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-202',
    flightNumber: 'SW 202',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A321neo Royal',
    departureAirport: 'HYD',
    arrivalAirport: 'MAA',
    departureTime: '09:15',
    arrivalTime: '10:30',
    duration: '1h 15m',
    durationMinutes: 75,
    distanceKm: 512,
    stops: 0,
    isInternational: false,
    status: 'Boarding',
    prices: {
      economy: 3499,
      premiumEconomy: 5499,
      business: 7499,
      firstClass: 14999
    },
    availableSeats: {
      economy: 35,
      premiumEconomy: 12,
      business: 8,
      firstClass: 4
    },
    terminal: 'T1',
    gate: 'A06',
    baggageCarousel: 'B2',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true
  },
  {
    id: 'SW-305',
    flightNumber: 'SW 305',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Boeing 787-9 Dreamliner',
    departureAirport: 'BLR',
    arrivalAirport: 'CCU',
    departureTime: '11:00',
    arrivalTime: '13:30',
    duration: '2h 30m',
    durationMinutes: 150,
    distanceKm: 1560,
    stops: 0,
    isInternational: false,
    status: 'Scheduled',
    prices: {
      economy: 5999,
      premiumEconomy: 7999,
      business: 11999,
      firstClass: 22999
    },
    availableSeats: {
      economy: 50,
      premiumEconomy: 16,
      business: 12,
      firstClass: 6
    },
    terminal: 'T2',
    gate: 'D12',
    baggageCarousel: 'C1',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-401',
    flightNumber: 'SW 401',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A320neo',
    departureAirport: 'BOM',
    arrivalAirport: 'GOI',
    departureTime: '14:20',
    arrivalTime: '15:35',
    duration: '1h 15m',
    durationMinutes: 75,
    distanceKm: 435,
    stops: 0,
    isInternational: false,
    status: 'On-Time',
    prices: {
      economy: 3199,
      premiumEconomy: 4799,
      business: 6999,
      firstClass: 12999
    },
    availableSeats: {
      economy: 60,
      premiumEconomy: 18,
      business: 10,
      firstClass: 4
    },
    terminal: 'T2',
    gate: 'C03',
    baggageCarousel: 'A1',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-501',
    flightNumber: 'SW 501',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Boeing 777-300ER Sovereign',
    departureAirport: 'DEL',
    arrivalAirport: 'DXB',
    departureTime: '08:40',
    arrivalTime: '11:15',
    duration: '4h 05m',
    durationMinutes: 245,
    distanceKm: 2192,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Valid passport with 6-month validity required. UAE visa on arrival / e-visa required for Indian passport holders.',
    status: 'Scheduled',
    prices: {
      economy: 14999,
      premiumEconomy: 21999,
      business: 34999,
      firstClass: 64999
    },
    availableSeats: {
      economy: 85,
      premiumEconomy: 24,
      business: 16,
      firstClass: 8
    },
    terminal: 'T3',
    gate: 'H08',
    baggageCarousel: 'D3',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true
  },
  {
    id: 'SW-601',
    flightNumber: 'SW 601',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Boeing 787-10 Royal Wing',
    departureAirport: 'BOM',
    arrivalAirport: 'LHR',
    departureTime: '02:15',
    arrivalTime: '07:30',
    duration: '9h 45m',
    durationMinutes: 585,
    distanceKm: 7198,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'UK Standard Visitor Visa required before boarding.',
    status: 'Scheduled',
    prices: {
      economy: 38999,
      premiumEconomy: 54999,
      business: 98999,
      firstClass: 185999
    },
    availableSeats: {
      economy: 110,
      premiumEconomy: 32,
      business: 20,
      firstClass: 8
    },
    terminal: 'T2',
    gate: 'F22',
    baggageCarousel: 'G9',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true
  },
  {
    id: 'SW-701',
    flightNumber: 'SW 701',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Boeing 777-300ER Imperial',
    departureAirport: 'DEL',
    arrivalAirport: 'JFK',
    departureTime: '01:30',
    arrivalTime: '07:15',
    duration: '15h 15m',
    durationMinutes: 915,
    distanceKm: 11755,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'US Non-Immigrant Visa (B1/B2/ESTA) required.',
    status: 'Scheduled',
    prices: {
      economy: 58999,
      premiumEconomy: 84999,
      business: 155999,
      firstClass: 295999
    },
    availableSeats: {
      economy: 140,
      premiumEconomy: 40,
      business: 24,
      firstClass: 8
    },
    terminal: 'T3',
    gate: 'G01',
    baggageCarousel: 'T4',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6],
    featured: true
  },
  {
    id: 'SW-801',
    flightNumber: 'SW 801',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A350-900',
    departureAirport: 'DEL',
    arrivalAirport: 'SIN',
    departureTime: '10:00',
    arrivalTime: '18:15',
    duration: '5h 45m',
    durationMinutes: 345,
    distanceKm: 4153,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Singapore SG Arrival Card and valid passport required.',
    status: 'Scheduled',
    prices: {
      economy: 16499,
      premiumEconomy: 24999,
      business: 42999,
      firstClass: 78999
    },
    availableSeats: {
      economy: 70,
      premiumEconomy: 20,
      business: 14,
      firstClass: 6
    },
    terminal: 'T3',
    gate: 'J05',
    baggageCarousel: 'C4',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-901',
    flightNumber: 'SW 901',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A350-1000 Prestige',
    departureAirport: 'BOM',
    arrivalAirport: 'CDG',
    departureTime: '03:45',
    arrivalTime: '09:20',
    duration: '9h 05m',
    durationMinutes: 545,
    distanceKm: 7010,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Schengen Visa required for travel to France & EU countries.',
    status: 'Scheduled',
    prices: {
      economy: 41999,
      premiumEconomy: 59999,
      business: 108999,
      firstClass: 199999
    },
    availableSeats: {
      economy: 95,
      premiumEconomy: 28,
      business: 18,
      firstClass: 6
    },
    terminal: 'T2',
    gate: 'E10',
    baggageCarousel: 'P2',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-112',
    flightNumber: 'SW 112',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A320neo',
    departureAirport: 'DEL',
    arrivalAirport: 'JAI',
    departureTime: '13:00',
    arrivalTime: '13:55',
    duration: '0h 55m',
    durationMinutes: 55,
    distanceKm: 240,
    stops: 0,
    isInternational: false,
    status: 'Scheduled',
    prices: {
      economy: 2499,
      premiumEconomy: 3999,
      business: 5499,
      firstClass: 9999
    },
    availableSeats: {
      economy: 48,
      premiumEconomy: 14,
      business: 8,
      firstClass: 4
    },
    terminal: 'T2',
    gate: 'A02',
    baggageCarousel: 'J1',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: 'SW-118',
    flightNumber: 'SW 118',
    airlineName: 'SkyWings Global',
    airlineCode: 'SW',
    aircraft: 'Airbus A321neo',
    departureAirport: 'BLR',
    arrivalAirport: 'BKK',
    departureTime: '23:30',
    arrivalTime: '04:45',
    duration: '3h 45m',
    durationMinutes: 225,
    distanceKm: 2480,
    stops: 0,
    isInternational: true,
    passportRequired: true,
    visaNotice: 'Thailand Visa Exemption / Visa on Arrival applicable.',
    status: 'Scheduled',
    prices: {
      economy: 13999,
      premiumEconomy: 19499,
      business: 32999,
      firstClass: 58999
    },
    availableSeats: {
      economy: 65,
      premiumEconomy: 20,
      business: 12,
      firstClass: 4
    },
    terminal: 'T2',
    gate: 'C11',
    baggageCarousel: 'K3',
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
  }
];

export const POPULAR_DESTINATIONS: Destination[] = [
  {
    id: 'dest-tir',
    city: 'Tirupati',
    code: 'TIR',
    country: 'India',
    tagline: 'Abode of Lord Venkateswara & Spiritual Serenity',
    description: 'Visit the world-renowned Tirumala Venkateswara Temple, ancient shrines, waterfalls of Talakona, and lush Seshachalam hills.',
    startingPrice: 3299,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Tirumala Temple', 'Sri Padmavathi Temple', 'Talakona Waterfall', 'Silathoranam'],
    weatherTemp: '31°C',
    weatherCondition: 'Sunny',
    bestTimeToVisit: 'September - March',
    category: 'heritage'
  },
  {
    id: 'dest-del',
    city: 'Delhi',
    code: 'DEL',
    country: 'India',
    tagline: 'Heart of India & Mughal Splendor',
    description: 'Experience centuries of history, grand monuments like India Gate & Red Fort, and vibrant culinary bazaars.',
    startingPrice: 4999,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['India Gate', 'Red Fort', 'Qutub Minar', 'Humayun’s Tomb'],
    weatherTemp: '31°C',
    weatherCondition: 'Sunny',
    bestTimeToVisit: 'October - March',
    category: 'heritage'
  },
  {
    id: 'dest-bom',
    city: 'Mumbai',
    code: 'BOM',
    country: 'India',
    tagline: 'The City of Dreams & Arabian Sea',
    description: 'Walk the Marine Drive Queen’s Necklace, visit Gateway of India, and enjoy coastal luxury suites.',
    startingPrice: 4999,
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Marine Drive', 'Gateway of India', 'Bandra-Worli Sea Link', 'Elephanta Caves'],
    weatherTemp: '29°C',
    weatherCondition: 'Sea Breeze',
    bestTimeToVisit: 'November - February',
    category: 'metropolis'
  },
  {
    id: 'dest-hyd',
    city: 'Hyderabad',
    code: 'HYD',
    country: 'India',
    tagline: 'City of Pearls & Royal Nizami Legacy',
    description: 'Famous for authentic Dum Biryani, historic Charminar, Golconda Fort, and high-tech Cyberabad.',
    startingPrice: 3499,
    image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Charminar', 'Golconda Fort', 'Hussain Sagar', 'Chowmahalla Palace'],
    weatherTemp: '28°C',
    weatherCondition: 'Pleasant',
    bestTimeToVisit: 'September - March',
    category: 'heritage'
  },
  {
    id: 'dest-dxb',
    city: 'Dubai',
    code: 'DXB',
    country: 'UAE',
    tagline: 'Futuristic Luxury & Desert Glamour',
    description: 'Burj Khalifa, Dubai Mall, desert safaris, private yacht cruises, and tax-free luxury shopping.',
    startingPrice: 14999,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Mall', 'Museum of the Future'],
    weatherTemp: '36°C',
    weatherCondition: 'Sunny Oasis',
    bestTimeToVisit: 'November - April',
    category: 'international'
  },
  {
    id: 'dest-lhr',
    city: 'London',
    code: 'LHR',
    country: 'United Kingdom',
    tagline: 'Timeless Royal Majesty & Big Ben',
    description: 'Buckingham Palace, Tower Bridge, West End theater shows, high tea, and iconic British museums.',
    startingPrice: 38999,
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Big Ben', 'London Eye', 'Tower of London', 'Buckingham Palace'],
    weatherTemp: '18°C',
    weatherCondition: 'Partly Cloudy',
    bestTimeToVisit: 'May - September',
    category: 'international'
  },
  {
    id: 'dest-sin',
    city: 'Singapore',
    code: 'SIN',
    country: 'Singapore',
    tagline: 'The Garden City of Tomorrow',
    description: 'Gardens by the Bay Supertrees, Marina Bay Sands SkyPark, Universal Studios Sentosa, and world-class street food.',
    startingPrice: 16499,
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Gardens by the Bay', 'Marina Bay Sands', 'Sentosa Island', 'Changi Jewel'],
    weatherTemp: '28°C',
    weatherCondition: 'Tropical',
    bestTimeToVisit: 'Year-round',
    category: 'international'
  },
  {
    id: 'dest-jfk',
    city: 'New York',
    code: 'JFK',
    country: 'United States',
    tagline: 'The City That Never Sleeps',
    description: 'Times Square lights, Central Park strolls, Broadway musicals, Empire State views, and Statue of Liberty.',
    startingPrice: 58999,
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Times Square', 'Central Park', 'Statue of Liberty', 'Empire State Building'],
    weatherTemp: '22°C',
    weatherCondition: 'Clear Sky',
    bestTimeToVisit: 'September - November / April - June',
    category: 'international'
  },
  {
    id: 'dest-goi',
    city: 'Goa',
    code: 'GOI',
    country: 'India',
    tagline: 'Sun-kissed Beaches & Tropical Serenity',
    description: 'Golden sandy shorelines, Portuguese architecture, water sports, vibrant beach shacks, and seafood delicacies.',
    startingPrice: 3199,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    popularAttractions: ['Baga Beach', 'Fort Aguada', 'Dudhsagar Falls', 'Old Goa Cathedrals'],
    weatherTemp: '29°C',
    weatherCondition: 'Beach Sunny',
    bestTimeToVisit: 'November - April',
    category: 'beach'
  }
];

export const DESTINATIONS = POPULAR_DESTINATIONS;

const now = Date.now();
const ONE_HOUR = 3600 * 1000;
const ONE_DAY = 24 * ONE_HOUR;

export const OFFERS: Offer[] = [
  {
    id: 'off-indep',
    title: 'Independence Day Mega Celebration',
    festivalName: 'Independence Day',
    subtitle: 'Flat 25% Off on All Domestic & Global Routes',
    description: 'Celebrate Indian freedom in the skies! Use code INDEPENDENCE25 for instant 25% discount up to ₹5,000 + free gourmet meal.',
    code: 'INDEPENDENCE25',
    discountPercent: 25,
    maxDiscount: 5000,
    minBookingValue: 4000,
    validTill: '2027-08-31',
    targetTimestamp: now + (3 * ONE_DAY) + (7 * ONE_HOUR) + (42 * 60 * 1000),
    category: 'festival',
    badge: '25% OFF',
    accentColor: 'from-orange-500 to-amber-500',
    image: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=800&q=80',
    terms: ['Valid on Economy, Premium Economy & Business Class', 'Complimentary Hindu / Jain meal upgrade', 'Free date change up to 24 hrs before departure']
  },
  {
    id: 'off-diwali',
    title: 'Diwali Royal Lights Bonanza',
    festivalName: 'Diwali',
    subtitle: 'Festive 35% Discount with SkyLounge Pass',
    description: 'Spread the light of joy with family! Get 35% off up to ₹7,500 on all flights with bonus 2,000 SkyMiles points.',
    code: 'DIWALI35',
    discountPercent: 35,
    maxDiscount: 7500,
    minBookingValue: 5000,
    validTill: '2027-11-15',
    targetTimestamp: now + (5 * ONE_DAY) + (14 * ONE_HOUR) + (18 * 60 * 1000),
    category: 'festival',
    badge: '35% OFF',
    accentColor: 'from-amber-500 to-yellow-500',
    image: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=800&q=80',
    terms: ['Includes free baggage allowance +5kg', 'Valid for bookings made for 2 or more travelers', 'Instant lounge access for Business flyers']
  },
  {
    id: 'off-republic',
    title: 'Republic Day Sovereign Offer',
    festivalName: 'Republic Day',
    subtitle: 'Flat 20% Instant Savings on Metros',
    description: 'Fly between Delhi, Mumbai, Hyderabad, Bengaluru, Kolkata & Tirupati with a flat 20% price drop.',
    code: 'REPUBLIC20',
    discountPercent: 20,
    maxDiscount: 4000,
    minBookingValue: 3000,
    validTill: '2027-01-31',
    targetTimestamp: now + (8 * ONE_DAY) + (4 * ONE_HOUR) + (30 * 60 * 1000),
    category: 'festival',
    badge: '20% OFF',
    accentColor: 'from-blue-600 to-indigo-600',
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    terms: ['No minimum passenger restriction', 'Applicable on both one-way and round-trip journeys']
  },
  {
    id: 'off-newyear',
    title: 'New Year Grand Countdown Promo',
    festivalName: 'New Year',
    subtitle: 'Huge 40% Off Across Worldwide Network',
    description: 'Ring in the New Year from the skies! Massive 40% off up to ₹15,000 using code NEWYEAR40.',
    code: 'NEWYEAR40',
    discountPercent: 40,
    maxDiscount: 15000,
    minBookingValue: 6000,
    validTill: '2027-01-05',
    targetTimestamp: now + (1 * ONE_DAY) + (11 * ONE_HOUR) + (20 * 60 * 1000),
    category: 'festival',
    badge: '40% OFF',
    accentColor: 'from-purple-600 to-pink-600',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    terms: ['Limited seats available per flight at promotional fare', 'Non-refundable after 48 hrs before travel']
  },
  {
    id: 'off-xmas',
    title: 'Christmas Wonder Express',
    festivalName: 'Christmas',
    subtitle: '30% Off on London, Paris & New York',
    description: 'Fly to magical winter wonderlands in Europe and USA with 30% savings up to ₹12,000 + festive champagne service.',
    code: 'CHRISTMAS30',
    discountPercent: 30,
    maxDiscount: 12000,
    minBookingValue: 15000,
    validTill: '2026-12-28',
    targetTimestamp: now + (6 * ONE_DAY) + (8 * ONE_HOUR) + (55 * 60 * 1000),
    category: 'festival',
    badge: '30% OFF',
    accentColor: 'from-emerald-500 to-teal-600',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    terms: ['Valid on long-haul international flights', 'First Class Royal Suite includes private limousine transfer']
  },
  {
    id: 'off-summer',
    title: 'Summer Vacation Family Escape',
    festivalName: 'Summer Vacation',
    subtitle: '15% Off + Extra Baggage Free',
    description: 'Escape the heat to Singapore, London, or Goa! Code SUMMER15 gives 15% discount + free 10kg baggage for families.',
    code: 'SUMMER15',
    discountPercent: 15,
    maxDiscount: 3500,
    minBookingValue: 3000,
    validTill: '2027-06-30',
    targetTimestamp: now + (9 * ONE_DAY) + (16 * ONE_HOUR) + (10 * 60 * 1000),
    category: 'seasonal',
    badge: '15% OFF',
    accentColor: 'from-cyan-500 to-blue-600',
    image: '',
    terms: ['Family discount: Extra ₹500 off on 3+ tickets', 'Instant mobile check-in']
  },
  {
    id: 'off-sankranti',
    title: 'Sankranti Regional Connect Offer',
    festivalName: 'Sankranti',
    subtitle: '20% Off on Andhra Pradesh & South India Routes',
    description: 'Celebrate Sankranti with family. Save 20% up to ₹3,000 on flights from Tirupati, Kadapa, Kurnool, Vijayawada, Rajahmundry, and Visakhapatnam.',
    code: 'SANKRANTI20',
    discountPercent: 20,
    maxDiscount: 3000,
    minBookingValue: 2500,
    validTill: '2027-01-20',
    targetTimestamp: now + (11 * ONE_DAY) + (5 * ONE_HOUR) + (15 * 60 * 1000),
    category: 'festival',
    badge: '20% OFF',
    accentColor: 'from-sky-600 to-blue-700',
    image: '',
    terms: ['Valid on domestic routes departing or arriving in South India', 'One coupon per booking reference']
  },
  {
    id: 'off-dussehra',
    title: 'Dussehra Festive Travel Offer',
    festivalName: 'Dussehra',
    subtitle: '25% Off on Domestic & Gulf Routes',
    description: 'Travel home or abroad this Dussehra with 25% off up to ₹5,500 on eligible Economy, Premium Economy, and Business fares.',
    code: 'DUSSEHRA25',
    discountPercent: 25,
    maxDiscount: 5500,
    minBookingValue: 4000,
    validTill: '2027-10-31',
    targetTimestamp: now + (7 * ONE_DAY) + (9 * ONE_HOUR) + (40 * 60 * 1000),
    category: 'festival',
    badge: '25% OFF',
    accentColor: 'from-blue-700 to-sky-600',
    image: '',
    terms: ['Minimum booking value ₹4,000', 'Applicable on one-way and round-trip flights']
  }
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    userName: 'Vikram Malhotra',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    userRole: 'Diamond Frequent Flyer',
    rating: 5,
    date: 'August 18, 2026',
    flightRoute: 'Tirupati (TIR) → Dubai (DXB)',
    cabinClass: 'business',
    reviewTitle: 'Flawless Connecting Flight with Lounge Pass',
    comment: 'The connecting flight from Tirupati via Hyderabad to Dubai was extraordinarily smooth. Seamless baggage transfer and 180° lie-flat beds on the Dubai leg.',
    verified: true
  },
  {
    id: 'rev-2',
    userName: 'Priya Sundaram',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    userRole: 'Platinum Member',
    rating: 5,
    date: 'August 14, 2026',
    flightRoute: 'Hyderabad (HYD) → Chennai (MAA)',
    cabinClass: 'premiumEconomy',
    reviewTitle: 'Punctual, seamless check-in & generous legroom',
    comment: 'Booked Premium Economy for a morning business flight. Boarding was fast, the extra 38-inch pitch was incredibly comfortable, and we touched down 10 minutes ahead of schedule.',
    verified: true
  },
  {
    id: 'rev-3',
    userName: 'Dr. Ananya Sen',
    userAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    userRole: 'Gold Member',
    rating: 5,
    date: 'August 09, 2026',
    flightRoute: 'Delhi (DEL) → London (LHR)',
    cabinClass: 'firstClass',
    reviewTitle: 'Royal First Suite & Imperial Dining',
    comment: 'The private suite on the Boeing 787 was absolute luxury. Dom Pérignon champagne and Michelin-star meal service made 9 hours feel like a spa visit.',
    verified: true
  },
  {
    id: 'rev-4',
    userName: 'Rahul Deshmukh',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    userRole: 'Verified Traveler',
    rating: 5,
    date: 'August 02, 2026',
    flightRoute: 'Tirupati (TIR) → Hyderabad (HYD)',
    cabinClass: 'economy',
    reviewTitle: 'Quick Regional Hopper at Great Price',
    comment: 'Took the morning flight from Tirupati to Hyderabad. Flight took only 1 hour, clean aircraft, polite staff, and applied the Independence Day coupon code!',
    verified: true
  }
];

export const TRAVEL_GUIDES: TravelGuide[] = [
  {
    id: 'tg-1',
    destination: 'Tirupati, India',
    title: 'The Sacred Pilgrimage: Tirumala & Seshachalam Wonder',
    snippet: 'Complete guide for VIP Darshan, scenic mountain trekking to Talakona, and heritage Dravidian architecture in Andhra Pradesh.',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    tags: ['Heritage', 'Spiritual', 'Nature']
  },
  {
    id: 'tg-2',
    destination: 'Dubai, UAE',
    title: '48 Hours in Dubai: Royal Skylines & Desert Luxury',
    snippet: 'Discover private yacht excursions from Dubai Marina, rooftop infinity lounges with Burj Khalifa views, and desert dune dining under starlit skies.',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    tags: ['Luxury', 'Shopping', 'Architecture']
  },
  {
    id: 'tg-3',
    destination: 'London, UK',
    title: 'The Royal Londoner: Historic Palaces & West End Nights',
    snippet: 'From changing of the guard at Buckingham Palace to high tea in Mayfair and musical spectacles in Covent Garden, plan your quintessential London escape.',
    readTime: '5 min read',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    tags: ['Heritage', 'Museums', 'Cuisine']
  },
  {
    id: 'tg-4',
    destination: 'Goa, India',
    title: 'Hidden Coastal Havens: North & South Goa Secrets',
    snippet: 'Experience pristine secluded beaches in South Goa, heritage Portuguese villas in Fontainhas, and candlelit seafood feasts by the Arabian Sea.',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    tags: ['Beaches', 'Seafood', 'Relaxation']
  }
];

export const INITIAL_USER: UserProfile = {
  id: 'usr-guest-01',
  name: 'Hemanth Kumar',
  email: 'hemanthkumarv724@gmail.com',
  phone: '+91 98765 43210',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  skyMilesNumber: 'SW-GOLD-84920',
  skyMilesTier: 'Gold',
  skyMilesBalance: 14850,
  savedPassengers: [
    {
      id: 'p-1',
      title: 'Mr',
      firstName: 'Hemanth',
      lastName: 'Kumar',
      type: 'adult',
      email: 'hemanthkumarv724@gmail.com',
      phone: '+91 98765 43210',
      dateOfBirth: '1995-06-15',
      gender: 'male',
      nationality: 'Indian',
      passportNumber: 'Z8920194',
      frequentFlyerNo: 'SW-GOLD-84920',
      mealPreference: 'Hindu Vegetarian',
      specialAssistance: 'None'
    }
  ],
  favoriteDestinations: ['TIR', 'DEL', 'BOM', 'DXB', 'LHR'],
  savedAirports: ['TIR', 'HYD', 'DEL', 'DXB'],
  preferredClass: 'business',
  createdAt: '2025-01-10',
  role: 'admin',
  preferredLanguage: 'en'
};

export function generateFlightSeats(flightId: string, bookedSeatNumbers: string[] = []): Seat[] {
  const seats: Seat[] = [];

  // First Class: Rows 1-2 (1-2-1 layout: A, D, G, K)
  for (let row = 1; row <= 2; row++) {
    ['A', 'D', 'G', 'K'].forEach(col => {
      const num = `${row}${col}`;
      seats.push({
        id: `${flightId}-${num}`,
        number: num,
        row,
        col,
        classType: 'firstClass',
        priceDelta: 0,
        isWindow: col === 'A' || col === 'K',
        isAisle: true,
        isMiddle: false,
        isExtraLegroom: true,
        isExitRow: false,
        isBooked: bookedSeatNumbers.includes(num)
      });
    });
  }

  // Business Class: Rows 3-6 (2-2-2 layout: A, C, D, F)
  for (let row = 3; row <= 6; row++) {
    ['A', 'C', 'D', 'F'].forEach(col => {
      const num = `${row}${col}`;
      seats.push({
        id: `${flightId}-${num}`,
        number: num,
        row,
        col,
        classType: 'business',
        priceDelta: 0,
        isWindow: col === 'A' || col === 'F',
        isAisle: col === 'C' || col === 'D',
        isMiddle: false,
        isExtraLegroom: true,
        isExitRow: false,
        isBooked: bookedSeatNumbers.includes(num)
      });
    });
  }

  // Premium Economy: Rows 7-10 (2-3-2 layout: A, C, D, E, F)
  for (let row = 7; row <= 10; row++) {
    ['A', 'C', 'D', 'E', 'F'].forEach(col => {
      const num = `${row}${col}`;
      seats.push({
        id: `${flightId}-${num}`,
        number: num,
        row,
        col,
        classType: 'premiumEconomy',
        priceDelta: 0,
        isWindow: col === 'A' || col === 'F',
        isAisle: col === 'C' || col === 'E',
        isMiddle: col === 'D',
        isExtraLegroom: true,
        isExitRow: row === 10,
        isBooked: bookedSeatNumbers.includes(num)
      });
    });
  }

  // Economy Class: Rows 11-28 (3-3 layout: A, B, C, D, E, F)
  for (let row = 11; row <= 28; row++) {
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach(col => {
      const num = `${row}${col}`;
      const isExit = row === 14 || row === 21;
      const isExtra = row === 11 || isExit;
      const delta = isExit ? 800 : isExtra ? 500 : (col === 'A' || col === 'F') ? 250 : 0;

      seats.push({
        id: `${flightId}-${num}`,
        number: num,
        row,
        col,
        classType: 'economy',
        priceDelta: delta,
        isWindow: col === 'A' || col === 'F',
        isAisle: col === 'C' || col === 'D',
        isMiddle: col === 'B' || col === 'E',
        isExtraLegroom: isExtra,
        isExitRow: isExit,
        isBooked: bookedSeatNumbers.includes(num)
      });
    });
  }

  return seats;
}

export const generateCabinSeats = (flightId: string, _aircraftName?: string): Seat[] => {
  return generateFlightSeats(flightId);
};

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
  id: 'cp_skywings_01',
  company_name: 'SkyWings Global',
  founder_name: 'VASANNAGARI HEMANTH KUMAR',
  ceo_name: 'VASANNAGARI HEMANTH KUMAR',
  short_name: 'V. HEMANTH KUMAR',
  platform_title: 'Global Airline Booking & AI Travel Platform',
  description: 'Founded and led by VASANNAGARI HEMANTH KUMAR, SkyWings Global is designed as a modern digital aviation platform connecting travelers with domestic and international flight options.',
  mission: 'To deliver seamless, modern, and transparent aviation connectivity across global metropolises and regional stations with cutting-edge digital intelligence and passenger-first service.',
  vision: 'To redefine digital flight booking and in-flight travel experiences by combining frictionless air travel with smart AI concierge capabilities and accessible regional corridors.',
  leadership_statement: 'At SkyWings Global, our commitment is to elevate every journey with punctuality, transparency, and accessible global-to-regional connectivity.',
  platform_purpose: 'Built to unify regional air travel with international long-haul routes, empowering passengers with instant bookings, transparent fares, and 24/7 intelligent travel assistance.',
  founder_photo_url: '',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-08-21T09:00:00Z'
};

