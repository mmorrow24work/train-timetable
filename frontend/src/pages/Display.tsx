import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { fetchBoard } from "../api/client";
import { usePolling } from "../api/usePolling";
import { BoardDesign } from "../components/BoardDesign";
import { WebDesign } from "../components/WebDesign";
import type { DisplayMode } from "../api/types";

const POLL_INTERVAL_MS = 30_000;
const ROWS = 3;

export function Display() {
  const { mode } = useParams<{ mode: DisplayMode }>();
  const [searchParams] = useSearchParams();

  const crs = searchParams.get("crs") ?? "";
  const platform = searchParams.get("platform") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const design = searchParams.get("design") === "web" ? "web" : "board";

  const params = useMemo(() => {
    const p = new URLSearchParams({ mode: mode ?? "", rows: String(ROWS) });
    if (mode === "platform") {
      p.set("crs", crs);
      p.set("platform", platform);
    } else if (mode === "station") {
      p.set("crs", crs);
    } else if (mode === "route") {
      p.set("from", from);
      p.set("to", to);
    }
    return p;
  }, [mode, crs, platform, from, to]);

  const configured =
    mode === "route" ? Boolean(from && to) : mode === "platform" ? Boolean(crs && platform) : Boolean(crs);

  const { data, error, loading } = usePolling(
    () => fetchBoard(params),
    POLL_INTERVAL_MS,
    [params.toString(), configured],
  );

  if (!mode || !configured) {
    return (
      <div className="config-error">
        <p>Missing station details for this display.</p>
        <Link to="/">Go back and set up a board</Link>
      </div>
    );
  }

  const displayError = error ?? (configured ? null : "Missing station configuration");

  return (
    <div className={`display display-${design}`}>
      {design === "web" ? (
        <WebDesign mode={mode} data={data} error={displayError} loading={loading} />
      ) : (
        <BoardDesign mode={mode} data={data} error={displayError} loading={loading} />
      )}
      <Link to="/" className="display-back">
        ← Change board
      </Link>
    </div>
  );
}
