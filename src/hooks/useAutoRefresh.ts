import { useEffect, useRef, useState } from "react";

export type AutoRefreshConfig = {
  intervalMs: number; // refresh interval in milliseconds
  enabled: boolean;
  onRefresh: () => void;
};

export function useAutoRefresh({ intervalMs, enabled, onRefresh }: AutoRefreshConfig) {
  const [timeUntilRefresh, setTimeUntilRefresh] = useState(intervalMs);
  const [isRunning, setIsRunning] = useState(enabled);
  const intervalRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);

  // Format time remaining as MM:SS
  const formatTimeRemaining = (ms: number): string => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Start the countdown
  const startCountdown = () => {
    const startTime = Date.now();

    countdownRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, intervalMs - elapsed);
      setTimeUntilRefresh(remaining);

      if (remaining <= 0) {
        if (countdownRef.current) {
          clearInterval(countdownRef.current);
          countdownRef.current = null;
        }
      }
    }, 1000);
  };

  // Reset and start new cycle
  const resetTimer = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setTimeUntilRefresh(intervalMs);
    if (isRunning) {
      startCountdown();
    }
  };

  // Manual refresh that resets the timer
  const manualRefresh = () => {
    onRefresh();
    resetTimer();
  };

  // Toggle auto-refresh on/off
  const toggleAutoRefresh = () => {
    setIsRunning(!isRunning);
  };

  // Start/stop based on enabled state and isRunning
  useEffect(() => {
    if (enabled && isRunning) {
      // Set up the main refresh interval
      intervalRef.current = setInterval(() => {
        onRefresh();
        resetTimer();
      }, intervalMs);

      // Start countdown
      startCountdown();
    } else {
      // Clean up intervals
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      setTimeUntilRefresh(intervalMs);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [enabled, isRunning, intervalMs, onRefresh]);

  // Reset timer when interval changes
  useEffect(() => {
    resetTimer();
  }, [intervalMs]);

  return {
    timeUntilRefresh,
    timeUntilRefreshFormatted: formatTimeRemaining(timeUntilRefresh),
    isRunning: enabled && isRunning,
    manualRefresh,
    toggleAutoRefresh,
  };
}
