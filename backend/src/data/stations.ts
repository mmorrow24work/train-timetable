import allStations from "uk-railway-stations/stations.json" with { type: "json" };
import type { StationSummary } from "../types.js";

const stations: StationSummary[] = (allStations as Array<{ stationName: string; crsCode: string }>).map(
  (station) => ({ stationName: station.stationName, crsCode: station.crsCode }),
);

const byCrs = new Map(stations.map((station) => [station.crsCode.toUpperCase(), station]));

export function findStation(crs: string): StationSummary | undefined {
  return byCrs.get(crs.toUpperCase());
}

export function searchStations(query: string, limit = 10): StationSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exactCrs = byCrs.get(q.toUpperCase());
  const results: StationSummary[] = [];
  if (exactCrs) results.push(exactCrs);

  for (const station of stations) {
    if (results.length >= limit) break;
    if (station.crsCode.toUpperCase() === q.toUpperCase()) continue;
    if (station.stationName.toLowerCase().startsWith(q)) results.push(station);
  }
  if (results.length < limit) {
    for (const station of stations) {
      if (results.length >= limit) break;
      if (results.includes(station)) continue;
      if (station.stationName.toLowerCase().includes(q)) results.push(station);
    }
  }
  return results.slice(0, limit);
}
