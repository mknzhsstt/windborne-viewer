type Props = {
  count: number;
  updatedAt: string;
  onRefresh: () => void;
};

export default function Header({ count, updatedAt, onRefresh }: Props) {
  // Small, readable top bar with a refresh button and data sources note.
  return (
    <header style={{ padding: 12 }}>
      <h1 style={{ margin: 0 }}>Windborne — Live Viewer</h1>
      <p style={{ margin: "4px 0" }}>
        Records: {count} • Updated: {updatedAt || "—"}
      </p>
      <button onClick={onRefresh}>Refresh</button>
      <p style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>
        Data sources: WindBorne (last 24h), OpenStreetMap (nearest city), Open-Meteo (optional weather).
      </p>
    </header>
  );
}
