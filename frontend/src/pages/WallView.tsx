import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { WallTile } from "../components/WallTile";
import type { WallBoardSpec } from "../api/types";

export function WallView() {
  const [searchParams] = useSearchParams();
  const design = searchParams.get("design") === "web" ? "web" : "board";

  const boards = useMemo<WallBoardSpec[]>(() => {
    const raw = searchParams.get("boards");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [searchParams]);

  if (boards.length === 0) {
    return (
      <div className="config-error">
        <p>No boards configured for this wall.</p>
        <Link to="/wall">Go back and add some boards</Link>
      </div>
    );
  }

  return (
    <div className={`wall wall-${design}`}>
      <div className="wall-grid">
        {boards.map((spec, i) => (
          <WallTile key={i} spec={spec} design={design} />
        ))}
      </div>
      <Link to="/wall" className="display-back">
        ← Change wall
      </Link>
    </div>
  );
}
