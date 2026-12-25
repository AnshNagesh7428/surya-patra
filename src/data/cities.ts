export interface CityPreset {
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
  utcOffsetMinutes: number;
}

export const OFFLINE_CITIES: CityPreset[] = [
  { name: 'Varanasi', region: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'New Delhi', region: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Mumbai', region: 'Maharashtra', country: 'India', latitude: 19.076, longitude: 72.8777, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Bengaluru', region: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Kolkata', region: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Chennai', region: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Hyderabad', region: 'Telangana', country: 'India', latitude: 17.385, longitude: 78.4867, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Pune', region: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Jaipur', region: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Ahmedabad', region: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Ujjain', region: 'Madhya Pradesh', country: 'India', latitude: 23.1765, longitude: 75.7885, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Rishikesh', region: 'Uttarakhand', country: 'India', latitude: 30.0869, longitude: 78.2676, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Ayodhya', region: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Lucknow', region: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Kochi', region: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Chandigarh', region: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Bhopal', region: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Patna', region: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Guwahati', region: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, timezoneId: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { name: 'Kathmandu', region: 'Bagmati', country: 'Nepal', latitude: 27.7172, longitude: 85.324, timezoneId: 'Asia/Kathmandu', utcOffsetMinutes: 345 },
  { name: 'Colombo', region: 'Western', country: 'Sri Lanka', latitude: 6.9271, longitude: 79.8612, timezoneId: 'Asia/Colombo', utcOffsetMinutes: 330 },
  { name: 'London', region: 'England', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezoneId: 'Europe/London', utcOffsetMinutes: 0 },
  { name: 'New York', region: 'New York', country: 'USA', latitude: 40.7128, longitude: -74.006, timezoneId: 'America/New_York', utcOffsetMinutes: -300 },
  { name: 'San Francisco', region: 'California', country: 'USA', latitude: 37.7749, longitude: -122.4194, timezoneId: 'America/Los_Angeles', utcOffsetMinutes: -480 },
  { name: 'Chicago', region: 'Illinois', country: 'USA', latitude: 41.8781, longitude: -87.6298, timezoneId: 'America/Chicago', utcOffsetMinutes: -360 },
  { name: 'Toronto', region: 'Ontario', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezoneId: 'America/Toronto', utcOffsetMinutes: -300 },
  { name: 'Dubai', region: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezoneId: 'Asia/Dubai', utcOffsetMinutes: 240 },
  { name: 'Singapore', region: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezoneId: 'Asia/Singapore', utcOffsetMinutes: 480 },
  { name: 'Tokyo', region: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, timezoneId: 'Asia/Tokyo', utcOffsetMinutes: 540 },
  { name: 'Sydney', region: 'NSW', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezoneId: 'Australia/Sydney', utcOffsetMinutes: 600 },
  { name: 'Berlin', region: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.405, timezoneId: 'Europe/Berlin', utcOffsetMinutes: 60 },
  { name: 'Paris', region: 'Île-de-France', country: 'France', latitude: 48.8566, longitude: 2.3522, timezoneId: 'Europe/Paris', utcOffsetMinutes: 60 },
  { name: 'Zurich', region: 'Zurich', country: 'Switzerland', latitude: 47.3769, longitude: 8.5417, timezoneId: 'Europe/Zurich', utcOffsetMinutes: 60 },
  { name: 'Bali (Denpasar)', region: 'Bali', country: 'Indonesia', latitude: -8.65, longitude: 115.2167, timezoneId: 'Asia/Makassar', utcOffsetMinutes: 480 },
  { name: 'Mauritius (Port Louis)', region: 'Port Louis', country: 'Mauritius', latitude: -20.1609, longitude: 57.5012, timezoneId: 'Indian/Mauritius', utcOffsetMinutes: 240 },
];

export const COMMON_TIMEZONES: Array<{ id: string; label: string; offsetMinutes: number }> = [
  { id: 'Asia/Kolkata', label: 'IST — India (UTC+05:30)', offsetMinutes: 330 },
  { id: 'Asia/Kathmandu', label: 'NPT — Nepal (UTC+05:45)', offsetMinutes: 345 },
  { id: 'Asia/Colombo', label: 'SLST — Sri Lanka (UTC+05:30)', offsetMinutes: 330 },
  { id: 'Asia/Dhaka', label: 'BST — Bangladesh (UTC+06:00)', offsetMinutes: 360 },
  { id: 'Asia/Dubai', label: 'GST — Gulf (UTC+04:00)', offsetMinutes: 240 },
  { id: 'Asia/Singapore', label: 'SGT — Singapore (UTC+08:00)', offsetMinutes: 480 },
  { id: 'Asia/Tokyo', label: 'JST — Japan (UTC+09:00)', offsetMinutes: 540 },
  { id: 'Australia/Sydney', label: 'AEST — Sydney (UTC+10:00)', offsetMinutes: 600 },
  { id: 'UTC', label: 'UTC — Coordinated Universal Time (UTC+00:00)', offsetMinutes: 0 },
  { id: 'Europe/London', label: 'GMT/BST — London (UTC+00:00)', offsetMinutes: 0 },
  { id: 'Europe/Berlin', label: 'CET — Central Europe (UTC+01:00)', offsetMinutes: 60 },
  { id: 'America/New_York', label: 'EST — Eastern US (UTC-05:00)', offsetMinutes: -300 },
  { id: 'America/Chicago', label: 'CST — Central US (UTC-06:00)', offsetMinutes: -360 },
  { id: 'America/Denver', label: 'MST — Mountain US (UTC-07:00)', offsetMinutes: -420 },
  { id: 'America/Los_Angeles', label: 'PST — Pacific US (UTC-08:00)', offsetMinutes: -480 },
  { id: 'Manual', label: 'Manual UTC Offset', offsetMinutes: 0 },
];

export function formatUtcOffset(minutes: number): string {
  const sign = minutes >= 0 ? '+' : '-';
  const abs = Math.abs(Math.round(minutes));
  const h = String(Math.floor(abs / 60)).padStart(2, '0');
  const m = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${h}:${m}`;
}
