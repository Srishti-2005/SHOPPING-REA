export const APP_NAME = "Shopying";
export const APP_TAGLINE = "Lowest Prices, Best Quality Shopping";
export const CITY = "Bengaluru";

export const PRESET_LOCATIONS = [
  { label: "Bengaluru · 560001", lat: 12.9716, lng: 77.5946 },
  { label: "Hyderabad · 500081", lat: 17.4401, lng: 78.3489 },
  { label: "Surat · 395002", lat: 21.1702, lng: 72.8311 },
  { label: "Jaipur · 302001", lat: 26.9124, lng: 75.7873 },
  { label: "Delhi NCR · 110001", lat: 28.6139, lng: 77.209 },
  { label: "Mumbai · 400001", lat: 19.076, lng: 72.8777 },
] as const;

export const ORDER_SIM_SECONDS = Number(process.env.ORDER_SIM_SECONDS ?? 20);

export const LOCATION_COOKIE = "sy_loc";
export const LOCAL_USER_COOKIE = "sy_local_user";
