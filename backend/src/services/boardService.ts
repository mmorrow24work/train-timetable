import { getFilteredBoard, getServiceDetails, getStationBoard } from "./huxleyClient.js";
import { TtlCache } from "../lib/cache.js";
import { findStation } from "../data/stations.js";
import type { BoardResponse, BoardRow, HuxleyService } from "../types.js";

const ARRIVAL_CACHE_TTL_MS = 20_000;
const arrivalCache = new TtlCache<string | null>(ARRIVAL_CACHE_TTL_MS);

// LDBWS has no server-side platform filter, so we over-fetch the board and filter client-side.
const PLATFORM_LOOKUP_ROWS = 15;

function stationName(crs: string): string {
  return findStation(crs)?.stationName ?? crs;
}

function primaryDestination(service: HuxleyService): { name: string; crs: string | null } {
  const dest = service.destination?.[0];
  if (!dest) return { name: "Unknown", crs: null };
  return { name: dest.via ? `${dest.locationName} ${dest.via}` : dest.locationName, crs: dest.crs };
}

/** Resolves the estimated arrival time at `targetCrs` by inspecting a service's calling points. */
async function resolveArrival(serviceId: string | null | undefined, targetCrs: string | null): Promise<string | null> {
  if (!serviceId || !targetCrs) return null;
  const cacheKey = `${serviceId}:${targetCrs}`;
  return arrivalCache.getOrLoad(cacheKey, async () => {
    try {
      const details = await getServiceDetails(serviceId);
      const points = (details.subsequentCallingPoints ?? []).flat();
      const match = points.find((point) => point.crs === targetCrs);
      if (!match) return null;
      return match.et ?? match.at ?? match.st ?? null;
    } catch {
      return null;
    }
  });
}

async function toRow(service: HuxleyService, arrivalTargetCrs: string | null): Promise<BoardRow> {
  const destination = primaryDestination(service);
  const eta = await resolveArrival(service.serviceID, arrivalTargetCrs ?? destination.crs);
  return {
    std: service.std ?? null,
    etd: service.isCancelled ? "Cancelled" : service.etd ?? null,
    platform: service.platform ?? null,
    operator: service.operator ?? null,
    destinationName: destination.name,
    destinationCrs: destination.crs,
    eta,
    cancelled: Boolean(service.isCancelled),
    serviceId: service.serviceID ?? null,
  };
}

export async function getStationBoardResponse(crs: string, rows: number): Promise<BoardResponse> {
  const board = await getStationBoard(crs, rows);
  const services = (board.trainServices ?? []).slice(0, rows);
  const boardRows = await Promise.all(services.map((service) => toRow(service, null)));
  return {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(crs) },
    rows: boardRows,
  };
}

export async function getPlatformBoardResponse(
  crs: string,
  platform: string,
  rows: number,
): Promise<BoardResponse> {
  const board = await getStationBoard(crs, PLATFORM_LOOKUP_ROWS);
  const services = (board.trainServices ?? []).filter((service) => service.platform === platform);
  const limited = services.slice(0, rows);
  const boardRows = await Promise.all(limited.map((service) => toRow(service, null)));
  const response: BoardResponse = {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(crs) },
    platform,
    rows: boardRows,
  };
  if (boardRows.length < rows) {
    response.warning = `Only found ${boardRows.length} upcoming departure(s) from platform ${platform} in the next ${PLATFORM_LOOKUP_ROWS} services.`;
  }
  return response;
}

export async function getRouteBoardResponse(
  fromCrs: string,
  toCrs: string,
  rows: number,
): Promise<BoardResponse> {
  const board = await getFilteredBoard(fromCrs, toCrs, rows);
  const services = (board.trainServices ?? []).slice(0, rows);
  const boardRows = await Promise.all(services.map((service) => toRow(service, toCrs)));
  return {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(fromCrs) },
    filterStation: { crs: toCrs, name: stationName(toCrs) },
    rows: boardRows,
  };
}
