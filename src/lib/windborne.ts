import type { Balloon } from "../types";

export type FetchStats = {
  balloons: Balloon[];
  totalRecords: number;
  filesLoaded: number;
  filesSkipped: number;
  errors: string[];
};

// Grab up to 24 hourly files (00.json ... 23.json) and combine them.
// If a file is missing or corrupted, I skip it and continue.
export async function fetchLast24h(): Promise<FetchStats> {
  const base = "https://a.windbornesystems.com/treasure";
  const results: Balloon[] = [];
  let filesLoaded = 0;
  let filesSkipped = 0;
  const errors: string[] = [];

  for (let h = 0; h < 24; h++) {
    const hour = String(h).padStart(2, "0");
    try {
      const res = await fetch(`${base}/${hour}.json`, { cache: "no-store" });
      if (!res.ok) {
        filesSkipped++;
        errors.push(`${hour}.json: ${res.status} ${res.statusText}`);
        continue;
      }

      const data = await res.json();
      // Support both array and object-of-records shapes.
      const arr = Array.isArray(data) ? data : Object.values(data ?? {});
      let validRecords = 0;

      for (const rec of arr) {
        const lat = Number(rec.lat ?? rec.latitude);
        const lon = Number(rec.lon ?? rec.lng ?? rec.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          results.push({ ...rec, lat, lon });
          validRecords++;
        }
      }

      filesLoaded++;
    } catch (error) {
      filesSkipped++;
      errors.push(`${hour}.json: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return {
    balloons: results,
    totalRecords: results.length,
    filesLoaded,
    filesSkipped,
    errors,
  };
}
