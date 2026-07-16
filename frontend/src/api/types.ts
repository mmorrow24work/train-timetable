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

export type DisplayMode = "platform" | "station" | "route";
export type DesignVariant = "board" | "web";
