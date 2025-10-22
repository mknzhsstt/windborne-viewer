// Shared shape for balloon-like records.
// I only depend on lat/lon; everything else is optional.
export type Balloon = {
  id?: string | number;
  lat?: number;
  lon?: number;
  ts?: number; // unix ms timestamp used to order points into a simple 24h path
  // keep the door open for any extra fields that might appear
  [k: string]: any;
};
