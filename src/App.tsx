import { useEffect, useState } from "react";
import Header from "./components/Header";
import MapView from "./components/MapView";
import ReplayControls from "./components/ReplayControls";
import { ToastContainer, useToast } from "./components/Toast";
import { fetchLast24h } from "./lib/windborne";
import {
  saveToLocalStorage,
  loadFromLocalStorage,
  formatTimeSince,
} from "./lib/storage";
import { useAutoRefresh } from "./hooks/useAutoRefresh";
import { useReplayAnimation } from "./hooks/useReplayAnimation";
import type { Balloon } from "./types";

// App coordinates data loading and passes it to the map.
// I keep state small and readable: just the data and a timestamp.
export default function App() {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [avgAlt, setAvgAlt] = useState<number | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [isReplayMode, setIsReplayMode] = useState(false);

  const { toasts, addToast, removeToast, updateToast } = useToast();

  async function refresh() {
    const loadingToastId = addToast("Updating balloon data...", "loading", 0);

    try {
      const stats = await fetchLast24h();

      // Update UI with new data
      setBalloons(stats.balloons);
      setUpdatedAt(new Date().toLocaleString());
      setIsOfflineMode(false);

      // Save to localStorage for offline fallback
      saveToLocalStorage(stats);

      // Compute average altitude if present
      const alts = stats.balloons
        .map((b) => Number(b.alt ?? b.altitude ?? b.height))
        .filter((n) => Number.isFinite(n));

      if (alts.length > 0) {
        const avg = alts.reduce((a, b) => a + b, 0) / alts.length;
        setAvgAlt(avg);
      } else {
        setAvgAlt(null);
      }

      // Show success message
      updateToast(
        loadingToastId,
        `Loaded ${stats.totalRecords} records from ${stats.filesLoaded} files${
          stats.filesSkipped > 0 ? `, skipped ${stats.filesSkipped} files` : ""
        }`,
        "success"
      );

      // Auto-dismiss success toast after 3 seconds
      setTimeout(() => removeToast(loadingToastId), 3000);

      // Show errors if any (but don't block the success)
      if (stats.errors.length > 0) {
        const errorSummary = stats.errors.slice(0, 3).join("; ");
        addToast(`Some files failed to load: ${errorSummary}`, "error", 8000);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);

      // Try to load from localStorage
      const cachedData = loadFromLocalStorage();
      if (cachedData) {
        setBalloons(cachedData.balloons);
        setAvgAlt(
          cachedData.balloons.length > 0
            ? cachedData.balloons
                .map((b) => Number(b.alt ?? b.altitude ?? b.height))
                .filter((n) => Number.isFinite(n))
                .reduce((sum, alt, _, arr) => sum + alt / arr.length, 0)
            : null
        );
        setUpdatedAt(
          `${new Date(cachedData.timestamp).toLocaleString()} (cached)`
        );
        setIsOfflineMode(true);

        updateToast(
          loadingToastId,
          `Using cached data from ${formatTimeSince(cachedData.timestamp)}`,
          "info"
        );
        setTimeout(() => removeToast(loadingToastId), 5000);
      } else {
        updateToast(
          loadingToastId,
          "Failed to load data and no cached data available",
          "error"
        );
        setTimeout(() => removeToast(loadingToastId), 5000);
      }
    }
  }

  // Auto-refresh setup (4 minutes = 240000ms)
  const autoRefresh = useAutoRefresh({
    intervalMs: 4 * 60 * 1000, // 4 minutes
    enabled: !isReplayMode, // Disable auto-refresh during replay
    onRefresh: refresh,
  });

  // Replay animation setup
  const replayAnimation = useReplayAnimation({
    balloons,
    speedMultiplier: 120, // 2 minutes per second of real time
  });

  const toggleReplay = () => {
    if (isReplayMode) {
      // Stop replay
      replayAnimation.stop();
      setIsReplayMode(false);
    } else {
      // Start replay
      setIsReplayMode(true);
      replayAnimation.play();
    }
  };

  useEffect(() => {
    // Sync replay mode with animation state
    if (replayAnimation.isStopped && isReplayMode) {
      setIsReplayMode(false);
    }
  }, [replayAnimation.isStopped, isReplayMode]);

  useEffect(() => {
    // initial load runs once when the app mounts
    refresh();
  }, []);

  return (
    <div
      style={{
        height: "100vh",
        display: "grid",
        gridTemplateRows: "auto 1fr",
        position: "relative",
      }}
    >
      <Header
        count={
          isReplayMode
            ? replayAnimation.visibleBalloons.length
            : balloons.length
        }
        updatedAt={updatedAt}
        onRefresh={autoRefresh.manualRefresh}
        avgAlt={avgAlt}
        isAutoRefreshEnabled={autoRefresh.isRunning}
        timeUntilRefresh={autoRefresh.timeUntilRefreshFormatted}
        onToggleAutoRefresh={autoRefresh.toggleAutoRefresh}
        isOfflineMode={isOfflineMode}
        isReplaying={isReplayMode}
        onToggleReplay={toggleReplay}
      />

      <div style={{ position: "relative" }}>
        <MapView
          balloons={isReplayMode ? replayAnimation.visibleBalloons : balloons}
          showWeather={!isReplayMode}
          isReplaying={isReplayMode}
          replayCurrentTime={replayAnimation.currentTime}
        />

        {isReplayMode && (
          <ReplayControls
            state={replayAnimation.state}
            progress={replayAnimation.progress}
            currentTime={replayAnimation.currentTime}
            timeRange={replayAnimation.timeRange}
            onPlay={replayAnimation.play}
            onPause={replayAnimation.pause}
            onStop={() => {
              replayAnimation.stop();
              setIsReplayMode(false);
            }}
            onSeek={replayAnimation.seekTo}
          />
        )}
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
