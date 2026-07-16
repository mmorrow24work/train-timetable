import type { HuxleyServiceDetails, HuxleyStationBoard } from "../types.js";

const BASE_URL = (process.env.HUXLEY_BASE_URL ?? "https://huxley2.azurewebsites.net").replace(/\/+$/, "");

async function getJson<T>(path: string): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Huxley2 request failed (${res.status}) for ${path}`);
  }
  return (await res.json()) as T;
}

export function getStationBoard(crs: string, numRows: number): Promise<HuxleyStationBoard> {
  return getJson<HuxleyStationBoard>(`/departures/${encodeURIComponent(crs)}/${numRows}`);
}

export function getFilteredBoard(
  fromCrs: string,
  toCrs: string,
  numRows: number,
): Promise<HuxleyStationBoard> {
  return getJson<HuxleyStationBoard>(
    `/departures/${encodeURIComponent(fromCrs)}/to/${encodeURIComponent(toCrs)}/${numRows}`,
  );
}

export function getServiceDetails(serviceId: string): Promise<HuxleyServiceDetails> {
  return getJson<HuxleyServiceDetails>(`/service/${encodeURIComponent(serviceId)}`);
}

export function getArrivalsBoard(crs: string, numRows: number): Promise<HuxleyStationBoard> {
  return getJson<HuxleyStationBoard>(`/arrivals/${encodeURIComponent(crs)}/${numRows}`);
}
