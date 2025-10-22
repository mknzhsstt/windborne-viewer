import type { Balloon } from "../types";

// Grab up to 24 hourly files (00.json ... 23.json) and combine them.
// If a file is missing or corrupted, I skip it and continue.
export async function fetchLast24h(): Promise<Balloon[]> {
  const base = "https://a.windbornesystems.com/treasure";
  const results: Balloon[] = [];

  for (let h = 0; h < 24; h++) {
    const hour = String(h).padStart(2, "0");
    try {
      const res = await fetch(`${base}/${hour}.json`, { cache: "no-store" });
      if (!res.ok) continue; // file not found or server unhappy → skip

      const data = await res.json();
      // Support both array and object-of-records shapes.
      const arr = Array.isArray(data) ? data : Object.values(data ?? {});

      for (const rec of arr) {
        const lat = Number(rec.lat ?? rec.latitude);
        const lon = Number(rec.lon ?? rec.lng ?? rec.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          results.push({ ...rec, lat, lon });
        }
      }
    } catch {
      // bad JSON or network hiccup → move on to the next hour
      continue;
    }
  }

  return results;
}
