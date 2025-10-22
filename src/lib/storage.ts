import type { Balloon } from "../types";
import type { FetchStats } from "./windborne";

const STORAGE_KEY = "windborne_last_good_data";
const STORAGE_TIMESTAMP_KEY = "windborne_last_good_timestamp";

export type StoredData = {
  balloons: Balloon[];
  timestamp: number;
  stats: Omit<FetchStats, 'balloons'>;
};

export function saveToLocalStorage(stats: FetchStats): void {
  try {
    const dataToStore: StoredData = {
      balloons: stats.balloons,
      timestamp: Date.now(),
      stats: {
        totalRecords: stats.totalRecords,
        filesLoaded: stats.filesLoaded,
        filesSkipped: stats.filesSkipped,
        errors: stats.errors,
      },
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToStore));
    localStorage.setItem(STORAGE_TIMESTAMP_KEY, Date.now().toString());
  } catch (error) {
    console.warn("Failed to save data to localStorage:", error);
  }
}

export function loadFromLocalStorage(): StoredData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const parsed = JSON.parse(data) as StoredData;

    // Validate the data structure
    if (!parsed.balloons || !Array.isArray(parsed.balloons)) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn("Failed to load data from localStorage:", error);
    return null;
  }
}

export function getLastUpdateTime(): number | null {
  try {
    const timestamp = localStorage.getItem(STORAGE_TIMESTAMP_KEY);
    return timestamp ? parseInt(timestamp, 10) : null;
  } catch (error) {
    console.warn("Failed to get last update time:", error);
    return null;
  }
}

export function formatTimeSince(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  } else {
    return 'just now';
  }
}

export function clearLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_TIMESTAMP_KEY);
  } catch (error) {
    console.warn("Failed to clear localStorage:", error);
  }
}
