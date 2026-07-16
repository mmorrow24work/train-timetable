import { Router } from "express";
import {
  getArrivalsBoardResponse,
  getPlatformBoardResponse,
  getRouteBoardResponse,
  getStationBoardResponse,
} from "../services/boardService.js";

export const boardRouter = Router();

function parseRows(value: unknown): number {
  const n = typeof value === "string" ? parseInt(value, 10) : NaN;
  if (Number.isNaN(n)) return 3;
  return Math.min(Math.max(n, 1), 6);
}

function isCrs(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z]{3}$/.test(value);
}

boardRouter.get("/", async (req, res) => {
  const { mode } = req.query;
  const rows = parseRows(req.query.rows);

  try {
    if (mode === "station") {
      if (!isCrs(req.query.crs)) {
        return res.status(400).json({ error: "crs must be a 3-letter station code" });
      }
      return res.json(await getStationBoardResponse(req.query.crs.toUpperCase(), rows));
    }

    if (mode === "platform") {
      if (!isCrs(req.query.crs)) {
        return res.status(400).json({ error: "crs must be a 3-letter station code" });
      }
      const platform = typeof req.query.platform === "string" ? req.query.platform.trim() : "";
      if (!platform) {
        return res.status(400).json({ error: "platform is required" });
      }
      return res.json(await getPlatformBoardResponse(req.query.crs.toUpperCase(), platform, rows));
    }

    if (mode === "route") {
      if (!isCrs(req.query.from) || !isCrs(req.query.to)) {
        return res.status(400).json({ error: "from and to must be 3-letter station codes" });
      }
      return res.json(
        await getRouteBoardResponse(req.query.from.toUpperCase(), req.query.to.toUpperCase(), rows),
      );
    }

    if (mode === "arrivals") {
      if (!isCrs(req.query.crs)) {
        return res.status(400).json({ error: "crs must be a 3-letter station code" });
      }
      return res.json(await getArrivalsBoardResponse(req.query.crs.toUpperCase(), rows));
    }

    return res.status(400).json({ error: "mode must be one of: platform, station, route, arrivals" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(502).json({ error: `Unable to fetch live train data: ${message}` });
  }
});
