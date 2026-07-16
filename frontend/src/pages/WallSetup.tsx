import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StationPicker } from "../components/StationPicker";
import { isBoardConfigured } from "../api/boardParams";
import type { DesignVariant, DisplayMode, StationSummary, WallBoardSpec } from "../api/types";

const MODES: { value: DisplayMode; label: string }[] = [
  { value: "platform", label: "Platform" },
  { value: "station", label: "Station" },
  { value: "route", label: "Route" },
  { value: "arrivals", label: "Arrivals" },
];

function specLabel(spec: WallBoardSpec, stationName: (crs?: string) => string): string {
  if (spec.mode === "platform") return `${stationName(spec.crs)} — Platform ${spec.platform}`;
  if (spec.mode === "route") return `${stationName(spec.from)} → ${stationName(spec.to)}`;
  if (spec.mode === "arrivals") return `${stationName(spec.crs)} — Arrivals`;
  return `${stationName(spec.crs)} — All platforms`;
}

export function WallSetup() {
  const navigate = useNavigate();
  const [design, setDesign] = useState<DesignVariant>("board");
  const [boards, setBoards] = useState<{ spec: WallBoardSpec; label: string }[]>([]);

  const [draftMode, setDraftMode] = useState<DisplayMode>("station");
  const [draftStation, setDraftStation] = useState<StationSummary | null>(null);
  const [draftFrom, setDraftFrom] = useState<StationSummary | null>(null);
  const [draftTo, setDraftTo] = useState<StationSummary | null>(null);
  const [draftPlatform, setDraftPlatform] = useState("");

  const draftSpec: WallBoardSpec = {
    mode: draftMode,
    crs: draftStation?.crsCode,
    platform: draftPlatform.trim() || undefined,
    from: draftFrom?.crsCode,
    to: draftTo?.crsCode,
  };
  const canAdd = isBoardConfigured(draftSpec);

  function stationName(crs?: string): string {
    if (!crs) return "";
    if (draftStation?.crsCode === crs) return draftStation.stationName;
    if (draftFrom?.crsCode === crs) return draftFrom.stationName;
    if (draftTo?.crsCode === crs) return draftTo.stationName;
    return crs;
  }

  function addBoard() {
    if (!canAdd) return;
    setBoards((current) => [...current, { spec: draftSpec, label: specLabel(draftSpec, stationName) }]);
    setDraftStation(null);
    setDraftFrom(null);
    setDraftTo(null);
    setDraftPlatform("");
  }

  function removeBoard(index: number) {
    setBoards((current) => current.filter((_, i) => i !== index));
  }

  function showWall() {
    if (boards.length === 0) return;
    const params = new URLSearchParams({ design, boards: JSON.stringify(boards.map((b) => b.spec)) });
    navigate(`/wall/view?${params.toString()}`);
  }

  return (
    <div className="home">
      <h1>Build a wall display</h1>
      <p className="home-intro">
        Add several boards and show them together on one screen — handy for a wall-mounted
        display combining, say, your home station and your work station.
      </p>

      <fieldset>
        <legend>Add a board</legend>
        <div className="option-grid">
          {MODES.map((option) => (
            <label key={option.value} className={`option-card${draftMode === option.value ? " selected" : ""}`}>
              <input
                type="radio"
                name="draft-mode"
                value={option.value}
                checked={draftMode === option.value}
                onChange={() => setDraftMode(option.value)}
              />
              <span className="option-label">{option.label}</span>
            </label>
          ))}
        </div>

        {draftMode !== "route" && (
          <StationPicker id="wall-station" label="Station" value={draftStation} onChange={setDraftStation} />
        )}
        {draftMode === "platform" && (
          <div className="field">
            <label htmlFor="wall-platform">Platform number</label>
            <input
              id="wall-platform"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 1"
              value={draftPlatform}
              onChange={(e) => setDraftPlatform(e.target.value)}
            />
          </div>
        )}
        {draftMode === "route" && (
          <>
            <StationPicker id="wall-from" label="From" value={draftFrom} onChange={setDraftFrom} />
            <StationPicker id="wall-to" label="To" value={draftTo} onChange={setDraftTo} />
          </>
        )}

        <button type="button" className="submit-button" disabled={!canAdd} onClick={addBoard}>
          + Add to wall
        </button>
      </fieldset>

      {boards.length > 0 && (
        <fieldset>
          <legend>Boards on this wall ({boards.length})</legend>
          <ul className="wall-board-list">
            {boards.map((board, i) => (
              <li key={i}>
                <span>{board.label}</span>
                <button type="button" onClick={() => removeBoard(i)} aria-label={`Remove ${board.label}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <fieldset>
        <legend>Design</legend>
        <div className="option-grid">
          <label className={`option-card${design === "board" ? " selected" : ""}`}>
            <input type="radio" name="wall-design" checked={design === "board"} onChange={() => setDesign("board")} />
            <span className="option-label">Platform board</span>
          </label>
          <label className={`option-card${design === "web" ? " selected" : ""}`}>
            <input type="radio" name="wall-design" checked={design === "web"} onChange={() => setDesign("web")} />
            <span className="option-label">Web dashboard</span>
          </label>
        </div>
      </fieldset>

      <button type="button" className="submit-button" disabled={boards.length === 0} onClick={showWall}>
        Show wall
      </button>

      <p className="home-wall-link">
        <Link to="/">← Back to single-board setup</Link>
      </p>
    </div>
  );
}
