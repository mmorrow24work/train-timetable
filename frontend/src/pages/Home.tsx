import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StationPicker } from "../components/StationPicker";
import type { DesignVariant, DisplayMode, StationSummary } from "../api/types";

const MODES: { value: DisplayMode; label: string; description: string }[] = [
  { value: "platform", label: "Platform", description: "Next 3 trains from a single platform" },
  { value: "station", label: "Station", description: "Next 3 trains from all platforms" },
  { value: "route", label: "Route", description: "Next 3 trains between two stations" },
  { value: "arrivals", label: "Arrivals", description: "Next 3 trains arriving at a station" },
];

const DESIGNS: { value: DesignVariant; label: string; description: string }[] = [
  { value: "board", label: "Platform board", description: "Looks like a real station departure board" },
  { value: "web", label: "Web dashboard", description: "Friendly light/dark card layout" },
];

export function Home() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<DisplayMode>("station");
  const [design, setDesign] = useState<DesignVariant>("board");
  const [station, setStation] = useState<StationSummary | null>(null);
  const [fromStation, setFromStation] = useState<StationSummary | null>(null);
  const [toStation, setToStation] = useState<StationSummary | null>(null);
  const [platform, setPlatform] = useState("");

  const canSubmit =
    mode === "route" ? Boolean(fromStation && toStation) : Boolean(station) && (mode !== "platform" || platform.trim() !== "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    const params = new URLSearchParams({ design });
    if (mode === "platform" && station) {
      params.set("crs", station.crsCode);
      params.set("platform", platform.trim());
    } else if ((mode === "station" || mode === "arrivals") && station) {
      params.set("crs", station.crsCode);
    } else if (mode === "route" && fromStation && toStation) {
      params.set("from", fromStation.crsCode);
      params.set("to", toStation.crsCode);
    }
    navigate(`/display/${mode}?${params.toString()}`);
  }

  return (
    <div className="home">
      <h1>UK Train Timetable</h1>
      <p className="home-intro">Live departures from National Rail, in the display of your choice.</p>

      <form className="home-form" onSubmit={handleSubmit}>
        <fieldset>
          <legend>1. Mode</legend>
          <div className="option-grid">
            {MODES.map((option) => (
              <label key={option.value} className={`option-card${mode === option.value ? " selected" : ""}`}>
                <input
                  type="radio"
                  name="mode"
                  value={option.value}
                  checked={mode === option.value}
                  onChange={() => setMode(option.value)}
                />
                <span className="option-label">{option.label}</span>
                <span className="option-description">{option.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>2. Stations</legend>
          {mode !== "route" && (
            <StationPicker id="station" label="Station" value={station} onChange={setStation} />
          )}
          {mode === "platform" && (
            <div className="field">
              <label htmlFor="platform">Platform number</label>
              <input
                id="platform"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 1"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              />
            </div>
          )}
          {mode === "route" && (
            <>
              <StationPicker id="from" label="From" value={fromStation} onChange={setFromStation} />
              <StationPicker id="to" label="To" value={toStation} onChange={setToStation} />
            </>
          )}
        </fieldset>

        <fieldset>
          <legend>3. Design</legend>
          <div className="option-grid">
            {DESIGNS.map((option) => (
              <label key={option.value} className={`option-card${design === option.value ? " selected" : ""}`}>
                <input
                  type="radio"
                  name="design"
                  value={option.value}
                  checked={design === option.value}
                  onChange={() => setDesign(option.value)}
                />
                <span className="option-label">{option.label}</span>
                <span className="option-description">{option.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="submit-button" disabled={!canSubmit}>
          Show board
        </button>
      </form>

      <p className="home-wall-link">
        Want several boards on one screen? <Link to="/wall">Build a wall display →</Link>
      </p>
    </div>
  );
}
