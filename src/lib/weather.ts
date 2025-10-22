// Minimal helper for current weather from Open-Meteo.
// If the call fails, I return null so the UI can show a friendly fallback.
export type CurrentWeather = { temperature?: number; windspeed?: number } | null;

export async function getCurrentWeather(lat: number, lon: number): Promise<CurrentWeather> {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.current_weather ?? null;
  } catch {
    return null;
  }
}
