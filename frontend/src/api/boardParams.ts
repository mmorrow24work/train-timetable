import type { DisplayMode } from "./types";

interface BoardParamsInput {
  mode: DisplayMode;
  crs?: string;
  platform?: string;
  from?: string;
  to?: string;
  rows: number;
}

export function buildBoardParams({ mode, crs, platform, from, to, rows }: BoardParamsInput): URLSearchParams {
  const p = new URLSearchParams({ mode, rows: String(rows) });
  if (mode === "platform") {
    p.set("crs", crs ?? "");
    p.set("platform", platform ?? "");
  } else if (mode === "station" || mode === "arrivals") {
    p.set("crs", crs ?? "");
  } else if (mode === "route") {
    p.set("from", from ?? "");
    p.set("to", to ?? "");
  }
  return p;
}

export function isBoardConfigured(input: Pick<BoardParamsInput, "mode" | "crs" | "platform" | "from" | "to">): boolean {
  if (input.mode === "route") return Boolean(input.from && input.to);
  if (input.mode === "platform") return Boolean(input.crs && input.platform);
  return Boolean(input.crs);
}
