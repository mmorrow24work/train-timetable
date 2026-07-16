import { Clock } from "./Clock";
import type { BoardResponse, DisplayMode } from "../api/types";

interface Props {
  mode: DisplayMode;
  data: BoardResponse | null;
  error: string | null;
  loading: boolean;
}

function title(mode: DisplayMode, data: BoardResponse | null): string {
  if (!data) return "LOADING...";
  if (mode === "platform") return `${data.station.name.toUpperCase()} — PLATFORM ${data.platform ?? ""}`;
  if (mode === "route" && data.filterStation) {
    return `${data.station.name.toUpperCase()} → ${data.filterStation.name.toUpperCase()}`;
  }
  return `${data.station.name.toUpperCase()} — ALL PLATFORMS`;
}

function etaHeading(): string {
  return "EST ARRIVAL";
}

export function BoardDesign({ mode, data, error, loading }: Props) {
  return (
    <div className="board">
      <div className="board-header">
        <span className="board-title">{title(mode, data)}</span>
        <Clock className="board-clock" />
      </div>

      {error && <div className="board-message board-error">{error}</div>}
      {!error && loading && !data && <div className="board-message">LOADING LIVE DEPARTURES...</div>}
      {!error && data && data.rows.length === 0 && (
        <div className="board-message">NO DEPARTURES FOUND{data.warning ? ` — ${data.warning}` : ""}</div>
      )}

      {!error && data && data.rows.length > 0 && (
        <table className="board-table">
          <thead>
            <tr>
              <th>Destination</th>
              {mode !== "platform" && <th>Plat</th>}
              <th>Sched</th>
              <th>Expected</th>
              <th>{etaHeading()}</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, i) => (
              <tr key={row.serviceId ?? i} className={row.cancelled ? "cancelled" : ""}>
                <td>{row.destinationName}</td>
                {mode !== "platform" && <td>{row.platform ?? "-"}</td>}
                <td>{row.std ?? "-"}</td>
                <td className={row.cancelled ? "status-bad" : "status-ok"}>{row.etd ?? "-"}</td>
                <td>{row.eta ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data?.warning && <div className="board-warning">{data.warning}</div>}
    </div>
  );
}
