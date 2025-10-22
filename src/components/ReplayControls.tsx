import type { ReplayState } from "../hooks/useReplayAnimation";

type Props = {
  state: ReplayState;
  progress: number;
  currentTime: number;
  timeRange: { min: number; max: number; duration: number };
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSeek: (progress: number) => void;
};

export default function ReplayControls({
  state,
  progress,
  currentTime,
  timeRange,
  onPlay,
  onPause,
  onStop,
  onSeek,
}: Props) {
  const formatTime = (timestamp: number) => {
    if (!timestamp) return "—";
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (timeRange.duration === 0) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        backgroundColor: "rgba(31, 31, 31, 0.95)",
        padding: "15px 20px",
        borderRadius: "10px",
        border: "1px solid #333",
        display: "flex",
        alignItems: "center",
        gap: "15px",
        color: "#f0f0f0",
        fontSize: "14px",
        backdropFilter: "blur(10px)",
        zIndex: 1000,
        minWidth: "400px",
      }}
    >
      {/* Play/Pause/Stop Controls */}
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          onClick={state === "playing" ? onPause : onPlay}
          style={{
            background: state === "playing" ? "#ef4444" : "#22c55e",
            border: "none",
            color: "white",
            padding: "8px 12px",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "12px",
            fontWeight: "600",
          }}
        >
          {state === "playing" ? "⏸️" : "▶️"}
        </button>
        <button
          onClick={onStop}
          style={{
            background: "#6b7280",
            border: "none",
            color: "white",
            padding: "8px 12px",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "12px",
            fontWeight: "600",
          }}
        >
          ⏹️
        </button>
      </div>

      {/* Progress Bar */}
      <div
        style={{ flex: 1, display: "flex", alignItems: "center", gap: "10px" }}
      >
        <span style={{ fontSize: "12px", color: "#ccc", minWidth: "60px" }}>
          {formatTime(currentTime)}
        </span>

        <div
          style={{
            flex: 1,
            height: "6px",
            backgroundColor: "#333",
            borderRadius: "3px",
            position: "relative",
            cursor: "pointer",
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newProgress = clickX / rect.width;
            onSeek(newProgress);
          }}
        >
          <div
            style={{
              height: "100%",
              backgroundColor: "#6366f1",
              borderRadius: "3px",
              width: `${progress * 100}%`,
              transition: state === "playing" ? "none" : "width 0.1s ease",
            }}
          />
        </div>

        <span style={{ fontSize: "12px", color: "#ccc", minWidth: "60px" }}>
          {formatTime(timeRange.min + timeRange.duration)}
        </span>
      </div>

      {/* Info */}
      <div style={{ fontSize: "12px", color: "#ccc", textAlign: "right" }}>
        <div>Replay: {formatDuration(timeRange.duration)}</div>
        <div style={{ color: state === "playing" ? "#22c55e" : "#6b7280" }}>
          {state === "playing"
            ? "Playing"
            : state === "paused"
            ? "Paused"
            : "Stopped"}
        </div>
      </div>
    </div>
  );
}
