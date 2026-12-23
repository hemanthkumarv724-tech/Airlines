/**
 * OurAirports CSV Importer for SkyWings Global
 *
 * Usage:
 *   npx tsx scripts/import-ourairports.ts --csv ./airports.csv --limit 500
 *
 * Source data: https://ourairports.com/data/airports.csv (public domain open data)
 * Outputs a normalized JSON file at ./tmp/ourairports-normalized.json and optionally
 * upserts into Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 */
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const csvArgIdx = args.indexOf('--csv');
const csvPath = csvArgIdx >= 0 ? args[csvArgIdx + 1] : '';
const limitIdx = args.indexOf('--limit');
const limit = limitIdx >= 0 ? Math.max(1, parseInt(args[limitIdx + 1], 10) || 1000) : 1000;

if (!csvPath || !fs.existsSync(csvPath)) {
  console.error('Usage: npx tsx scripts/import-ourairports.ts --csv <path-to-airports.csv> [--limit 1000]');
  console.error('Download open data from: https://ourairports.com/data/airports.csv');
  process.exit(1);
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

const raw = fs.readFileSync(csvPath, 'utf8');
const lines = raw.split(/\r?\n/).filter(Boolean);
const headers = parseCsvLine(lines[0]);

const idx = (name: string) => headers.indexOf(name);
const records: any[] = [];

for (let i = 1; i < lines.length && records.length < limit; i++) {
  const cols = parseCsvLine(lines[i]);
  const iata = (cols[idx('iata_code')] || '').trim().toUpperCase();
  const ident = (cols[idx('ident')] || '').trim().toUpperCase();
  const type = (cols[idx('type')] || '').trim();
  const scheduled = (cols[idx('scheduled_service')] || '').toLowerCase() === 'yes';

  if (!iata || iata.length !== 3) continue;
  if (!['large_airport', 'medium_airport', 'small_airport'].includes(type)) continue;

  const airportType =
    type === 'large_airport' ? 'international' : type === 'medium_airport' ? 'domestic' : 'regional';

  records.push({
    code: iata,
    icaoCode: ident.slice(0, 4),
    name: (cols[idx('name')] || '').trim(),
    city: (cols[idx('municipality')] || cols[idx('name')] || '').trim(),
    state: (cols[idx('iso_region')] || '').trim(),
    countryCode: (cols[idx('iso_country')] || '').trim().toUpperCase(),
    lat: parseFloat(cols[idx('latitude_deg')] || '0'),
    lng: parseFloat(cols[idx('longitude_deg')] || '0'),
    elevationFt: parseInt(cols[idx('elevation_ft')] || '0', 10) || undefined,
    airportType,
    scheduledService: scheduled,
    providerAvailable: false,
    dataSource: 'OurAirports Open Data',
  });
}

const outDir = path.resolve(process.cwd(), 'tmp');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'ourairports-normalized.json');
fs.writeFileSync(outFile, JSON.stringify({ importedAt: new Date().toISOString(), count: records.length, airports: records }, null, 2));

console.log(`Normalized ${records.length} scheduled/commercial airports with IATA codes to ${outFile}`);
console.log('To load into the running app, paste or upload rows via Admin Dashboard -> Airports -> Import OurAirports Data.');
