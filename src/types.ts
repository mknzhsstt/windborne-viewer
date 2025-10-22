// Shared shape for balloon-like records.
// I only depend on lat/lon; everything else is optional.
export type Balloon = {
  id?: string | number;
  lat?: number;
  lon?: number;
  // keep the door open for any extra fields that might appear
  [k: string]: any;
};
