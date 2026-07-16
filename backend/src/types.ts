export type BoardMode = "platform" | "station" | "route";

export interface BoardRow {
  std: string | null;
  etd: string | null;
  platform: string | null;
  operator: string | null;
  destinationName: string;
  destinationCrs: string | null;
  eta: string | null;
  cancelled: boolean;
  serviceId: string | null;
}

export interface BoardResponse {
  generatedAt: string;
  station: { crs: string; name: string };
  filterStation?: { crs: string; name: string };
  platform?: string;
  rows: BoardRow[];
  warning?: string;
}

export interface StationSummary {
  stationName: string;
  crsCode: string;
}

// --- Huxley2 / LDBWS raw response shapes (camelCase, see Huxley2 controllers) ---

export interface HuxleyLocation {
  locationName: string;
  crs: string;
  via?: string | null;
}

export interface HuxleyService {
  std?: string | null;
  etd?: string | null;
  sta?: string | null;
  eta?: string | null;
  platform?: string | null;
  operator?: string | null;
  isCancelled?: boolean;
  serviceID?: string | null;
  destination?: HuxleyLocation[] | null;
  origin?: HuxleyLocation[] | null;
}

export interface HuxleyStationBoard {
  generatedAt: string;
  locationName: string;
  crs: string;
  trainServices?: HuxleyService[] | null;
}

export interface HuxleyCallingPoint {
  locationName: string;
  crs: string;
  st?: string | null;
  et?: string | null;
  at?: string | null;
  isCancelled?: boolean;
}

export interface HuxleyServiceDetails {
  generatedAt: string;
  serviceID?: string | null;
  previousCallingPoints?: HuxleyCallingPoint[][] | null;
  subsequentCallingPoints?: HuxleyCallingPoint[][] | null;
}
