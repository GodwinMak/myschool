// Distance in metres between two GPS points (haversine).
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
const distanceM = (a, b) => {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(x))));
};
const validPoint = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);

// School days follow East Africa Time (UTC+3), whatever the server's clock zone is.
const EAT = 3 * 3600 * 1000;
const today = (now = Date.now()) => new Date(now + EAT).toISOString().slice(0, 10);
const weekdayOf = (ymd) => { const d = new Date(`${ymd}T00:00:00Z`).getUTCDay(); return d === 0 ? 7 : d; };
module.exports = { distanceM, validPoint, today, weekdayOf };
