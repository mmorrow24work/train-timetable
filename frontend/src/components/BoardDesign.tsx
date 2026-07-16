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
  if (mode === "arrivals") return `${data.station.name.toUpperCase()} — ARRIVALS`;
  return `${data.station.name.toUpperCase()} — ALL PLATFORMS`;
}

export function BoardDesign({ mode, data, error, loading }: Props) {
  const isArrivals = mode === "arrivals";
  const noDataLabel = isArrivals ? "NO ARRIVALS FOUND" : "NO DEPARTURES FOUND";
  const loadingLabel = isArrivals ? "LOADING LIVE ARRIVALS..." : "LOADING LIVE DEPARTURES...";

  return (
    <div className="board">
      <div className="board-header">
        <span className="board-title">{title(mode, data)}</span>
        <Clock className="board-clock" />
      </div>

      {data?.alerts && data.alerts.length > 0 && (
        <div className="board-alerts">
          {data.alerts.map((alert, i) => (
            <div key={i} className="board-alert">
              ⚠ {alert}
            </div>
          ))}
        </div>
      )}

      {error && <div className="board-message board-error">{error}</div>}
      {!error && loading && !data && <div className="board-message">{loadingLabel}</div>}
      {!error && data && data.rows.length === 0 && (
        <div className="board-message">{noDataLabel}{data.warning ? ` — ${data.warning}` : ""}</div>
      )}

      {!error && data && data.rows.length > 0 && (
        <table className="board-table">
          <thead>
            <tr>
              <th>{isArrivals ? "Origin" : "Destination"}</th>
              {mode !== "platform" && <th>Plat</th>}
              <th>Sched</th>
              <th>Expected</th>
              {!isArrivals && <th>Est arrival</th>}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, i) => (
              <tr key={row.serviceId ?? i} className={row.cancelled ? "cancelled" : ""}>
                <td>{isArrivals ? row.originName : row.destinationName}</td>
                {mode !== "platform" && <td>{row.platform ?? "-"}</td>}
                <td>{(isArrivals ? row.sta : row.std) ?? "-"}</td>
                <td className={row.cancelled ? "status-bad" : "status-ok"}>
                  {(isArrivals ? row.eta : row.etd) ?? "-"}
                </td>
                {!isArrivals && <td>{row.eta ?? "-"}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data?.warning && <div className="board-warning">{data.warning}</div>}
    </div>
  );
}
