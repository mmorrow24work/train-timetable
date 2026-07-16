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
  return "All platforms";
}

function etaLabel(): string {
  return "Est. arrival";
}

export function WebDesign({ mode, data, error, loading }: Props) {
  const { theme, toggle } = useTheme();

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

      {error && <div className="web-card web-error">{error}</div>}
      {!error && loading && !data && <div className="web-card">Loading live departures...</div>}
      {!error && data && data.rows.length === 0 && (
        <div className="web-card">No departures found{data.warning ? ` — ${data.warning}` : ""}</div>
      )}

      {!error && data && data.rows.length > 0 && (
        <div className="web-cards">
          {data.rows.map((row, i) => (
            <div key={row.serviceId ?? i} className={`web-row-card${row.cancelled ? " cancelled" : ""}`}>
              <div className="web-row-main">
                <span className="web-destination">{row.destinationName}</span>
                {mode !== "platform" && <span className="web-platform">Platform {row.platform ?? "-"}</span>}
              </div>
              <div className="web-row-times">
                <div>
                  <span className="web-time-label">Scheduled</span>
                  <span className="web-time-value">{row.std ?? "-"}</span>
                </div>
                <div>
                  <span className="web-time-label">Expected</span>
                  <span className={`web-time-value ${row.cancelled ? "status-bad" : "status-ok"}`}>
                    {row.etd ?? "-"}
                  </span>
                </div>
                <div>
                  <span className="web-time-label">{etaLabel()}</span>
                  <span className="web-time-value">{row.eta ?? "-"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {data?.warning && <div className="web-warning">{data.warning}</div>}
    </div>
  );
}
