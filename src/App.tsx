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

  async function refresh() {
    const data = await fetchLast24h();     // best-effort parse; skips bad files
    setBalloons(data);
    setUpdatedAt(new Date().toLocaleString());
  }

  useEffect(() => {
    // initial load runs once when the app mounts
    refresh();
  }, []);

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateRows: "auto 1fr" }}>
      <Header count={balloons.length} updatedAt={updatedAt} onRefresh={refresh} />
      <MapView balloons={balloons} showWeather={true} />
    </div>
  );
}
