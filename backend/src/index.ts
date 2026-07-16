import express from "express";
import { boardRouter } from "./routes/board.js";
import { stationsRouter } from "./routes/stations.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/board", boardRouter);
app.use("/api/stations", stationsRouter);

app.listen(port, () => {
  console.log(`train-timetable backend listening on :${port}`);
});
