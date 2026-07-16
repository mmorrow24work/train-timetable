import { Router } from "express";
import { searchStations } from "../data/stations.js";

export const stationsRouter = Router();

stationsRouter.get("/search", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  res.json({ results: searchStations(q) });
});
