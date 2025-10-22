type Props = {
  count: number;
  updatedAt: string;
  onRefresh: () => void;
  avgAlt?: number | null;
  isAutoRefreshEnabled?: boolean;
  timeUntilRefresh?: string;
  onToggleAutoRefresh?: () => void;
  isOfflineMode?: boolean;
  isReplaying?: boolean;
  onToggleReplay?: () => void;
};

export default function Header({
  count,
  updatedAt,
  onRefresh,
  avgAlt,
  isAutoRefreshEnabled = false,
  timeUntilRefresh,
  onToggleAutoRefresh,
  isOfflineMode = false,
  isReplaying = false,
  onToggleReplay,
}: Props) {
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
        {isOfflineMode && (
          <span
            style={{ fontSize: "0.8rem", color: "#fbbf24", marginLeft: "10px" }}
          >
            (OFFLINE)
          </span>
        )}
      </h1>

      <div
        style={{
          fontSize: "0.95rem",
          color: "#ccc",
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <span>
          <strong>Active Balloons:</strong> {count}
        </span>
        <span>
          <strong>Last Updated:</strong> {updatedAt || "—"}
        </span>
        <span>
          <strong>Avg Altitude:</strong>{" "}
          {avgAlt ? `${avgAlt.toFixed(0)} m` : "—"}
        </span>
        {isAutoRefreshEnabled && timeUntilRefresh && (
          <span style={{ color: "#22c55e" }}>
            <strong>Next refresh:</strong> {timeUntilRefresh}
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        {onToggleReplay && (
          <button
            onClick={onToggleReplay}
            style={{
              background: isReplaying ? "#ef4444" : "#3b82f6",
              border: "none",
              color: "white",
              padding: "0.5rem 1rem",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "0.2s ease",
              fontSize: "0.9rem",
            }}
          >
            {isReplaying ? "⏹️ Stop" : "⏯️ Replay 24h"}
          </button>
        )}

        {onToggleAutoRefresh && (
          <button
            onClick={onToggleAutoRefresh}
            style={{
              background: isAutoRefreshEnabled ? "#ef4444" : "#000000",
              border: "none",
              color: "white",
              padding: "0.5rem 1rem",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "0.2s ease",
              fontSize: "0.9rem",
            }}
          >
            {isAutoRefreshEnabled ? "⏸️ Auto" : "▶️ Auto"}
          </button>
        )}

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
          🔄 Refresh
        </button>
      </div>
    </header>
  );
}
