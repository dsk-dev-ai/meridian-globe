export const HUBS = [
  { id: 'new-york', city: 'New York', country: 'United States', flag: '🇺🇸', region: 'North America', lat: 40.7128, lng: -74.006, tz: 'America/New_York', currency: 'USD' },
  { id: 'san-francisco', city: 'San Francisco', country: 'United States', flag: '🇺🇸', region: 'North America', lat: 37.7749, lng: -122.4194, tz: 'America/Los_Angeles', currency: 'USD' },
  { id: 'toronto', city: 'Toronto', country: 'Canada', flag: '🇨🇦', region: 'North America', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto', currency: 'CAD' },
  { id: 'sao-paulo', city: 'São Paulo', country: 'Brazil', flag: '🇧🇷', region: 'South America', lat: -23.5505, lng: -46.6333, tz: 'America/Sao_Paulo', currency: 'BRL' },
  { id: 'london', city: 'London', country: 'United Kingdom', flag: '🇬🇧', region: 'Europe', lat: 51.5074, lng: -0.1278, tz: 'Europe/London', currency: 'GBP' },
  { id: 'paris', city: 'Paris', country: 'France', flag: '🇫🇷', region: 'Europe', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris', currency: 'EUR' },
  { id: 'berlin', city: 'Berlin', country: 'Germany', flag: '🇩🇪', region: 'Europe', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin', currency: 'EUR' },
  { id: 'zurich', city: 'Zurich', country: 'Switzerland', flag: '🇨🇭', region: 'Europe', lat: 47.3769, lng: 8.5417, tz: 'Europe/Zurich', currency: 'CHF' },
  { id: 'amsterdam', city: 'Amsterdam', country: 'Netherlands', flag: '🇳🇱', region: 'Europe', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam', currency: 'EUR' },
  { id: 'dubai', city: 'Dubai', country: 'United Arab Emirates', flag: '🇦🇪', region: 'Middle East', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai', currency: 'AED' },
  { id: 'mumbai', city: 'Mumbai', country: 'India', flag: '🇮🇳', region: 'Asia-Pacific', lat: 19.076, lng: 72.8777, tz: 'Asia/Kolkata', currency: 'INR' },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', flag: '🇸🇬', region: 'Asia-Pacific', lat: 1.3521, lng: 103.8198, tz: 'Asia/Singapore', currency: 'SGD' },
  { id: 'hong-kong', city: 'Hong Kong', country: 'China', flag: '🇭🇰', region: 'Asia-Pacific', lat: 22.3193, lng: 114.1694, tz: 'Asia/Hong_Kong', currency: 'HKD' },
  { id: 'seoul', city: 'Seoul', country: 'South Korea', flag: '🇰🇷', region: 'Asia-Pacific', lat: 37.5665, lng: 126.978, tz: 'Asia/Seoul', currency: 'KRW' },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', flag: '🇯🇵', region: 'Asia-Pacific', lat: 35.6762, lng: 139.6503, tz: 'Asia/Tokyo', currency: 'JPY' },
  { id: 'sydney', city: 'Sydney', country: 'Australia', flag: '🇦🇺', region: 'Asia-Pacific', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney', currency: 'AUD' }
];

export const REGIONS = ['All regions', ...new Set(HUBS.map((h) => h.region))];

export const WORK_START_HOUR = 9;
export const WORK_END_HOUR = 17;

export const OPEN_COLOR = '#40ffb5';
export const CLOSED_COLOR = '#ff5a75';
export const ACCENT_COLOR = '#38e1ff';
