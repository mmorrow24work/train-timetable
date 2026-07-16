import { useEffect, useRef, useState } from "react";
import { searchStations } from "../api/client";
import type { StationSummary } from "../api/types";

interface Props {
  id: string;
  label: string;
  value: StationSummary | null;
  onChange: (station: StationSummary | null) => void;
}

export function StationPicker({ id, label, value, onChange }: Props) {
  const [query, setQuery] = useState(value?.stationName ?? "");
  const [results, setResults] = useState<StationSummary[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setQuery(value?.stationName ?? "");
  }, [value]);

  function handleInput(next: string) {
    setQuery(next);
    onChange(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!next.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      const stations = await searchStations(next);
      setResults(stations);
      setOpen(stations.length > 0);
    }, 200);
  }

  function select(station: StationSummary) {
    onChange(station);
    setQuery(station.stationName);
    setOpen(false);
  }

  return (
    <div className="field station-picker">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        placeholder="Start typing a station name..."
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && (
        <ul className="station-picker-results">
          {results.map((station) => (
            <li key={station.crsCode}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => select(station)}>
                {station.stationName} <span className="crs">{station.crsCode}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
