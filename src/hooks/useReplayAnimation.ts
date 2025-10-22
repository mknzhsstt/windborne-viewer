import { useEffect, useRef, useState } from "react";
import type { Balloon } from "../types";

export type ReplayState = "stopped" | "playing" | "paused";

export type ReplayConfig = {
  balloons: Balloon[];
  speedMultiplier?: number; // How fast to play (1 = real time, 60 = 1 hour per minute)
  onProgressUpdate?: (progress: number, currentTime: number) => void;
};

export function useReplayAnimation({ balloons, speedMultiplier = 60, onProgressUpdate }: ReplayConfig) {
  const [state, setState] = useState<ReplayState>("stopped");
  const [currentTime, setCurrentTime] = useState(0);
  const [progress, setProgress] = useState(0); // 0-1
  const animationRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(0);

  // Get time bounds from balloon data
  const timeRange = (() => {
    const timestamps = balloons
      .map(b => b.ts)
      .filter((ts): ts is number => typeof ts === 'number')
      .sort((a, b) => a - b);

    if (timestamps.length === 0) {
      return { min: 0, max: 0, duration: 0 };
    }

    const min = timestamps[0];
    const max = timestamps[timestamps.length - 1];
    return { min, max, duration: max - min };
  })();

  // Get balloons visible at current time
  const getVisibleBalloons = (time: number): Balloon[] => {
    if (timeRange.duration === 0) return [];

    return balloons.filter(balloon => {
      const balloonTime = balloon.ts || 0;
      return balloonTime <= time;
    });
  };

  // Animation loop
  const animate = () => {
    const now = Date.now();
    const deltaTime = now - lastUpdateRef.current;
    lastUpdateRef.current = now;

    if (state === "playing" && timeRange.duration > 0) {
      // Convert real time delta to simulation time delta
      const simulationDelta = deltaTime * speedMultiplier;
      const newTime = Math.min(currentTime + simulationDelta, timeRange.min + timeRange.duration);

      setCurrentTime(newTime);

      const newProgress = timeRange.duration > 0
        ? (newTime - timeRange.min) / timeRange.duration
        : 0;
      setProgress(newProgress);

      onProgressUpdate?.(newProgress, newTime);

      // Check if we've reached the end
      if (newTime >= timeRange.min + timeRange.duration) {
        setState("stopped");
        return;
      }
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  // Start animation loop
  useEffect(() => {
    lastUpdateRef.current = Date.now();
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state, currentTime, timeRange, speedMultiplier]);

  const play = () => {
    setState("playing");
  };

  const pause = () => {
    setState("paused");
  };

  const stop = () => {
    setState("stopped");
    setCurrentTime(timeRange.min);
    setProgress(0);
    onProgressUpdate?.(0, timeRange.min);
  };

  const seekTo = (progressValue: number) => {
    const clampedProgress = Math.max(0, Math.min(1, progressValue));
    const newTime = timeRange.min + (clampedProgress * timeRange.duration);
    setCurrentTime(newTime);
    setProgress(clampedProgress);
    onProgressUpdate?.(clampedProgress, newTime);
  };

  const togglePlayPause = () => {
    if (state === "stopped") {
      play();
    } else if (state === "playing") {
      pause();
    } else {
      play();
    }
  };

  return {
    state,
    progress,
    currentTime,
    timeRange,
    visibleBalloons: getVisibleBalloons(currentTime),
    play,
    pause,
    stop,
    seekTo,
    togglePlayPause,
    isPlaying: state === "playing",
    isPaused: state === "paused",
    isStopped: state === "stopped",
  };
}
