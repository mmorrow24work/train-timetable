import { getArrivalsBoard, getFilteredBoard, getServiceDetails, getStationBoard } from "./huxleyClient.js";
import { TtlCache } from "../lib/cache.js";
import { findStation } from "../data/stations.js";
import type { BoardResponse, BoardRow, HuxleyNrccMessage, HuxleyService, HuxleyStationBoard } from "../types.js";

const ARRIVAL_CACHE_TTL_MS = 20_000;
const arrivalCache = new TtlCache<string | null>(ARRIVAL_CACHE_TTL_MS);

// LDBWS has no server-side platform filter, so we over-fetch the board and filter client-side.
const PLATFORM_LOOKUP_ROWS = 15;

function stationName(crs: string): string {
  return findStation(crs)?.stationName ?? crs;
}

function primaryLocation(locations: HuxleyService["destination"]): { name: string; crs: string | null } {
  const loc = locations?.[0];
  if (!loc) return { name: "Unknown", crs: null };
  return { name: loc.via ? `${loc.locationName} ${loc.via}` : loc.locationName, crs: loc.crs };
}

function extractAlerts(board: HuxleyStationBoard): string[] | undefined {
  const messages = board.nrccMessages;
  if (!messages || messages.length === 0) return undefined;
  const strip = (html: string) => html.replace(/<[^>]*>/g, "").trim();
  const texts = messages
    .map((message: HuxleyNrccMessage) => {
      if (!message) return null;
      if (typeof message === "string") return strip(message);
      const value = message.value ?? message.xhtmlMessage;
      return value ? strip(value) : null;
    })
    .filter((text): text is string => Boolean(text));
  return texts.length > 0 ? texts : undefined;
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

async function toDepartureRow(service: HuxleyService, arrivalTargetCrs: string | null): Promise<BoardRow> {
  const destination = primaryLocation(service.destination);
  const eta = await resolveArrival(service.serviceID, arrivalTargetCrs ?? destination.crs);
  return {
    std: service.std ?? null,
    etd: service.isCancelled ? "Cancelled" : service.etd ?? null,
    sta: null,
    platform: service.platform ?? null,
    operator: service.operator ?? null,
    destinationName: destination.name,
    destinationCrs: destination.crs,
    originName: null,
    originCrs: null,
    eta,
    cancelled: Boolean(service.isCancelled),
    serviceId: service.serviceID ?? null,
  };
}

function toArrivalRow(service: HuxleyService): BoardRow {
  const origin = primaryLocation(service.origin);
  return {
    std: null,
    etd: null,
    sta: service.sta ?? null,
    platform: service.platform ?? null,
    operator: service.operator ?? null,
    destinationName: null,
    destinationCrs: null,
    originName: origin.name,
    originCrs: origin.crs,
    eta: service.isCancelled ? "Cancelled" : service.eta ?? null,
    cancelled: Boolean(service.isCancelled),
    serviceId: service.serviceID ?? null,
  };
}

export async function getStationBoardResponse(crs: string, rows: number): Promise<BoardResponse> {
  const board = await getStationBoard(crs, rows);
  const services = (board.trainServices ?? []).slice(0, rows);
  const boardRows = await Promise.all(services.map((service) => toDepartureRow(service, null)));
  return {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(crs) },
    rows: boardRows,
    alerts: extractAlerts(board),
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
  const boardRows = await Promise.all(limited.map((service) => toDepartureRow(service, null)));
  const response: BoardResponse = {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(crs) },
    platform,
    rows: boardRows,
    alerts: extractAlerts(board),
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
  const boardRows = await Promise.all(services.map((service) => toDepartureRow(service, toCrs)));
  return {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(fromCrs) },
    filterStation: { crs: toCrs, name: stationName(toCrs) },
    rows: boardRows,
    alerts: extractAlerts(board),
  };
}

export async function getArrivalsBoardResponse(crs: string, rows: number): Promise<BoardResponse> {
  const board = await getArrivalsBoard(crs, rows);
  const services = (board.trainServices ?? []).slice(0, rows);
  const boardRows = services.map((service) => toArrivalRow(service));
  return {
    generatedAt: board.generatedAt,
    station: { crs: board.crs, name: board.locationName || stationName(crs) },
    rows: boardRows,
    alerts: extractAlerts(board),
  };
}
