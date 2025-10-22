import { useEffect, useState } from "react";
import Header from "./components/Header";
import MapView from "./components/MapView";
import { fetchLast24h } from "./lib/windborne";
import type { Balloon } from "./types";

// App coordinates data loading and passes it to the map.
// I keep state small and readable: just the data and a timestamp.
export default function App() {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [avgAlt, setAvgAlt] = useState<number | null>(null);

  async function refresh() {
    const data = await fetchLast24h(); // best-effort parse; skips bad files
    setBalloons(data);
    setUpdatedAt(new Date().toLocaleString());

    // compute average altitude if present
    const alts = data
      .map((b) => Number(b.alt ?? b.altitude ?? b.height))
      .filter((n) => Number.isFinite(n));

    if (alts.length > 0) {
      const avg = alts.reduce((a, b) => a + b, 0) / alts.length;
      setAvgAlt(avg);
    } else {
      setAvgAlt(null);
    }
  }

  useEffect(() => {
    // initial load runs once when the app mounts
    refresh();
  }, []);

  return (
    <div
      style={{ height: "100vh", display: "grid", gridTemplateRows: "auto 1fr" }}
    >
      <Header
        count={balloons.length}
        updatedAt={updatedAt}
        onRefresh={refresh}
        avgAlt={avgAlt}
      />
      <MapView balloons={balloons} showWeather={true} />
    </div>
  );
}
