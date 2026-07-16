import { Clock } from "./Clock";
import { useTheme } from "../useTheme";
import type { BoardResponse, DisplayMode } from "../api/types";

interface Props {
  mode: DisplayMode;
  data: BoardResponse | null;
  error: string | null;
  loading: boolean;
}

function subtitle(mode: DisplayMode, data: BoardResponse | null): string {
  if (!data) return "";
  if (mode === "platform") return `Platform ${data.platform ?? ""}`;
  if (mode === "route" && data.filterStation) return `Trains to ${data.filterStation.name}`;
  if (mode === "arrivals") return "Arrivals, all platforms";
  return "All platforms";
}

export function WebDesign({ mode, data, error, loading }: Props) {
  const { theme, toggle } = useTheme();
  const isArrivals = mode === "arrivals";
  const emptyLabel = isArrivals ? "No arrivals found" : "No departures found";
  const loadingLabel = isArrivals ? "Loading live arrivals..." : "Loading live departures...";

  return (
    <div className="web">
      <header className="web-header">
        <div>
          <h1>{data?.station.name ?? "Loading..."}</h1>
          <p className="web-subtitle">{subtitle(mode, data)}</p>
        </div>
        <div className="web-header-right">
          <Clock className="web-clock" />
          <button type="button" className="theme-toggle" onClick={toggle} aria-label="Toggle theme">
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>
      </header>

      {data?.alerts && data.alerts.length > 0 && (
        <div className="web-alerts">
          {data.alerts.map((alert, i) => (
            <div key={i} className="web-alert">
              ⚠ {alert}
            </div>
          ))}
        </div>
      )}

      {error && <div className="web-card web-error">{error}</div>}
      {!error && loading && !data && <div className="web-card">{loadingLabel}</div>}
      {!error && data && data.rows.length === 0 && (
        <div className="web-card">{emptyLabel}{data.warning ? ` — ${data.warning}` : ""}</div>
      )}

      {!error && data && data.rows.length > 0 && (
        <div className="web-cards">
          {data.rows.map((row, i) => (
            <div key={row.serviceId ?? i} className={`web-row-card${row.cancelled ? " cancelled" : ""}`}>
              <div className="web-row-main">
                <span className="web-destination">{isArrivals ? row.originName : row.destinationName}</span>
                {mode !== "platform" && <span className="web-platform">Platform {row.platform ?? "-"}</span>}
              </div>
              <div className="web-row-times">
                <div>
                  <span className="web-time-label">Scheduled</span>
                  <span className="web-time-value">{(isArrivals ? row.sta : row.std) ?? "-"}</span>
                </div>
                <div>
                  <span className="web-time-label">Expected</span>
                  <span className={`web-time-value ${row.cancelled ? "status-bad" : "status-ok"}`}>
                    {(isArrivals ? row.eta : row.etd) ?? "-"}
                  </span>
                </div>
                {!isArrivals && (
                  <div>
                    <span className="web-time-label">Est. arrival</span>
                    <span className="web-time-value">{row.eta ?? "-"}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {data?.warning && <div className="web-warning">{data.warning}</div>}
    </div>
  );
}
