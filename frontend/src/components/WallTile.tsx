import { useMemo } from "react";
import { fetchBoard } from "../api/client";
import { usePolling } from "../api/usePolling";
import { buildBoardParams } from "../api/boardParams";
import { BoardDesign } from "./BoardDesign";
import { WebDesign } from "./WebDesign";
import type { DesignVariant, WallBoardSpec } from "../api/types";

const POLL_INTERVAL_MS = 30_000;
const ROWS = 3;

interface Props {
  spec: WallBoardSpec;
  design: DesignVariant;
}

export function WallTile({ spec, design }: Props) {
  const params = useMemo(
    () => buildBoardParams({ mode: spec.mode, crs: spec.crs, platform: spec.platform, from: spec.from, to: spec.to, rows: ROWS }),
    [spec.mode, spec.crs, spec.platform, spec.from, spec.to],
  );

  const { data, error, loading } = usePolling(() => fetchBoard(params), POLL_INTERVAL_MS, [params.toString()]);

  return (
    <div className="wall-tile">
      {design === "web" ? (
        <WebDesign mode={spec.mode} data={data} error={error} loading={loading} />
      ) : (
        <BoardDesign mode={spec.mode} data={data} error={error} loading={loading} />
      )}
    </div>
  );
}
