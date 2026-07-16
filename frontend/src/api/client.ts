import type { BoardResponse, StationSummary } from "./types";

async function parseErrorBody(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.error ?? `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function fetchBoard(params: URLSearchParams): Promise<BoardResponse> {
  const res = await fetch(`/api/board?${params.toString()}`);
  if (!res.ok) throw new Error(await parseErrorBody(res));
  return res.json();
}

export async function searchStations(query: string): Promise<StationSummary[]> {
  if (!query.trim()) return [];
  const res = await fetch(`/api/stations/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.results ?? [];
}
