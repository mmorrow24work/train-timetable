export interface BoardRow {
  std: string | null;
  etd: string | null;
  sta: string | null;
  platform: string | null;
  operator: string | null;
  destinationName: string | null;
  destinationCrs: string | null;
  originName: string | null;
  originCrs: string | null;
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
  alerts?: string[];
}

export interface StationSummary {
  stationName: string;
  crsCode: string;
}

export type DisplayMode = "platform" | "station" | "route" | "arrivals";
export type DesignVariant = "board" | "web";

export interface WallBoardSpec {
  mode: DisplayMode;
  crs?: string;
  platform?: string;
  from?: string;
  to?: string;
  label?: string;
}
