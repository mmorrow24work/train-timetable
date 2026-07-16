# UK Train Timetable

A self-hosted dashboard for live UK train departures, in three display modes and two
visual designs. Not affiliated with National Rail or Network Rail.

## Modes

- **Platform** — next 3 trains departing a single platform (e.g. Platform 1 at Coventry)
- **Station** — next 3 trains departing a station across all platforms
- **Route** — next 3 trains from one station to another (e.g. Coventry → Birmingham New Street)

Every mode shows the live clock, destination, latest estimated departure time, and
estimated arrival time (at the train's destination, or at the requested "to" station in
Route mode).

## Designs

- **Platform board** — black background, amber text, styled like a real station departure
  board
- **Web dashboard** — a friendlier card-based UI with automatic light/dark mode (follows
  your system preference, with a manual toggle)

## Prerequisites

- Windows with **WSL2** and **Docker Desktop** (with the WSL2 backend enabled), or any
  machine with Docker + Docker Compose
- Normal internet access — the app calls the public [Huxley2](https://github.com/jpsingleton/Huxley2)
  JSON proxy for live National Rail data, no API key required

## Quick start

```bash
git clone https://github.com/mmorrow24work/train-timetable.git
cd train-timetable
cp .env.example .env   # optional, defaults work out of the box
docker compose up --build
```

Open **http://localhost:8080**, pick a mode, station(s), and design, and you're set.

To stop: `docker compose down`. To run in the background: `docker compose up -d --build`.

## Configuration

Set in `.env` (see `.env.example`):

| Variable          | Default                              | Purpose                                   |
| ------------------ | ------------------------------------- | ------------------------------------------ |
| `HUXLEY_BASE_URL`  | `https://huxley2.azurewebsites.net`  | Huxley2 instance to fetch live data from  |
| `WEB_PORT`         | `8080`                                | Host port the web UI is published on      |

If you'd rather not depend on the public Huxley2 demo (no uptime guarantee), you can
[self-host Huxley2](https://github.com/jpsingleton/Huxley2#running-with-docker) and point
`HUXLEY_BASE_URL` at your own instance.

## Architecture

```
backend/    Express + TypeScript API — calls Huxley2, resolves arrival times, station search
frontend/   React + TypeScript (Vite) SPA — mode/design picker + live-polling display
```

- The backend polls Huxley2's departure-board endpoints and, for each service, looks up
  its full calling-point list (`/service/{id}`) to resolve an estimated arrival time at
  the relevant station.
- The frontend polls the backend every 30 seconds and ticks its own clock independently
  every second.
- Station name search/autocomplete is powered by the
  [`uk-railway-stations`](https://github.com/davwheat/uk-railway-stations) dataset
  (© contributors, [ODbL-1.0](https://opendatacommons.org/licenses/odbl/1-0/)).

## Data source

Live departure data is provided by [Huxley2](https://github.com/jpsingleton/Huxley2), a
free community JSON proxy for National Rail's official Darwin/LDBWS real-time feed. The
public demo instance comes with no uptime guarantee — if it's down, the app will show a
"unable to reach live train data" message and keep retrying automatically.
