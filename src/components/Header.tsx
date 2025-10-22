type Props = {
  count: number;
  updatedAt: string;
  onRefresh: () => void;
  avgAlt?: number | null;
};

export default function Header({ count, updatedAt, onRefresh, avgAlt }: Props) {
  return (
    <header
      style={{
        backgroundColor: "#1f1f1f",
        padding: "1rem 1.5rem",
        borderBottom: "1px solid #333",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px",
      }}
    >
      <h1 style={{ fontSize: "1.8rem", margin: 0, color: "#f0f0f0" }}>
        🌍 Windborne — Live Viewer
      </h1>

      <div style={{ fontSize: "0.95rem", color: "#ccc" }}>
        <strong>Active Balloons:</strong> {count} &nbsp;|&nbsp;
        <strong>Last Updated:</strong> {updatedAt || "—"} &nbsp;|&nbsp;
        <strong>Avg Altitude:</strong> {avgAlt ? `${avgAlt.toFixed(0)} m` : "—"}
      </div>

      <button
        onClick={onRefresh}
        style={{
          background: "#22c55e",
          border: "none",
          color: "white",
          padding: "0.5rem 1rem",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "600",
          transition: "0.2s ease",
        }}
      >
        Refresh
      </button>
    </header>
  );
}
