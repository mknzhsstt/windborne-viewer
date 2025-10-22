// Simple in-memory cache so repeated clicks don't hammer Nominatim.
const cityCache = new Map<string, string>();

// Turn a lat/lon into a readable "City, Country" label.
// If the service can’t provide a city, I return "Unknown location".
export async function getNearestCity(lat: number, lon: number): Promise<string> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  if (cityCache.has(key)) return cityCache.get(key)!;

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=jsonv2`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("reverse geocode failed");
    const data = await res.json();

    const a = data.address ?? {};
    const city =
      a.city || a.town || a.village || a.hamlet || a.locality || "Unknown";
    const country =
      a.country || (a.country_code ? a.country_code.toUpperCase() : "");
    const label = country ? `${city}, ${country}` : city;

    cityCache.set(key, label);
    return label;
  } catch {
    return "Unknown location";
  }
}
