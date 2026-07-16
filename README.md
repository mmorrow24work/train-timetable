# UK Train Timetable

A self-hosted dashboard for live UK train departures, in four display modes (plus a
multi-board wall display) and two visual designs. Not affiliated with National Rail or
Network Rail.

## Modes

- **Platform** — next 3 trains departing a single platform (e.g. Platform 1 at Coventry)
- **Station** — next 3 trains departing a station across all platforms
- **Route** — next 3 trains from one station to another (e.g. Coventry → Birmingham New Street)
- **Arrivals** — next 3 trains arriving at a station, showing where each one started its journey

Departure modes (platform/station/route) show the live clock, destination, latest
estimated departure time, and estimated arrival time (at the train's destination, or at
the requested "to" station in Route mode). Arrivals mode shows the live clock, origin
station, scheduled arrival, and estimated arrival at this station.

If a station has an active National Rail service alert (e.g. a signalling fault or
planned disruption), it's shown as a banner above the board in any mode.

### Wall display — multiple boards on one screen

Beyond the single-board modes above, you can combine several boards (any mix of modes and
stations) into one tiled display — handy for a wall-mounted screen showing, say, your home
station and your work station together. Build one at `/wall`.

## Designs

- **Platform board** — black background, amber text, styled like a real station departure
  board
- **Web dashboard** — a friendlier card-based UI with automatic light/dark mode (follows
  your system preference, with a manual toggle)

## Screenshots

Illustrative examples using sample departure data for Coventry (COV) and Birmingham New
Street (BHM) — actual times, platforms, and delays will reflect whatever Huxley2 returns
live.

### Home — pick your mode and design

![Home screen](docs/screenshots/home.png)

### Platform mode — Coventry, Platform 1

Next 3 trains departing a single platform.

![Platform mode, platform board design](docs/screenshots/platform-board.png)

![Platform mode, web dashboard, light mode](docs/screenshots/platform-web-light.png)

![Platform mode, web dashboard, dark mode](docs/screenshots/platform-web-dark.png)

### Station mode — Coventry, all platforms

Next 3 trains departing the station across any platform.

![Station mode, platform board design](docs/screenshots/station-board.png)

![Station mode, web dashboard, light mode](docs/screenshots/station-web-light.png)

![Station mode, web dashboard, dark mode](docs/screenshots/station-web-dark.png)

### Route mode — Coventry → Birmingham New Street

Next 3 trains between two specific stations, with the estimated arrival resolved for the
destination station rather than the train's ultimate destination.

![Route mode, platform board design](docs/screenshots/route-board.png)

![Route mode, web dashboard, light mode](docs/screenshots/route-web-light.png)

![Route mode, web dashboard, dark mode](docs/screenshots/route-web-dark.png)

### Arrivals mode — Coventry

Next 3 trains arriving at a station, with their origin, scheduled arrival, and estimated
arrival. This example also shows the service alert banner (a live National Rail
disruption message for the station).

![Arrivals mode, platform board design, with a service alert banner](docs/screenshots/arrivals-board.png)

![Arrivals mode, web dashboard, light mode, with a service alert banner](docs/screenshots/arrivals-web-light.png)

![Arrivals mode, web dashboard, dark mode](docs/screenshots/arrivals-web-dark.png)

### Service alerts

Any active National Rail alert for a station is shown as a banner above the board, in any
mode and either design.

![Service alert banner shown above a station board, web dashboard](docs/screenshots/alert-banner-web.png)

### Wall display — multiple boards on one screen

Setup page for adding boards to a wall, and the resulting tiled display combining a
station board, a platform board, and a route board.

![Wall display setup page](docs/screenshots/wall-setup.png)

![Wall display combining several boards, web dashboard design](docs/screenshots/wall-view-web.png)

![Wall display combining several boards, platform board design](docs/screenshots/wall-view-board.png)

### More examples — London Euston, Manchester, Westhoughton

#### Platform mode — London Euston, Platform 1

![Platform mode at London Euston, platform board design](docs/screenshots/platform-euston-board.png)

![Platform mode at London Euston, web dashboard, light mode](docs/screenshots/platform-euston-web-light.png)

![Platform mode at London Euston, web dashboard, dark mode](docs/screenshots/platform-euston-web-dark.png)

#### Station mode — Manchester Piccadilly, all platforms

![Station mode at Manchester Piccadilly, platform board design](docs/screenshots/station-manchester-board.png)

![Station mode at Manchester Piccadilly, web dashboard, light mode](docs/screenshots/station-manchester-web-light.png)

![Station mode at Manchester Piccadilly, web dashboard, dark mode](docs/screenshots/station-manchester-web-dark.png)

#### Route mode — Westhoughton → Manchester Piccadilly

![Route mode from Westhoughton to Manchester Piccadilly, platform board design](docs/screenshots/route-westhoughton-manchester-board.png)

![Route mode from Westhoughton to Manchester Piccadilly, web dashboard, light mode](docs/screenshots/route-westhoughton-manchester-web-light.png)

![Route mode from Westhoughton to Manchester Piccadilly, web dashboard, dark mode](docs/screenshots/route-westhoughton-manchester-web-dark.png)

#### Route mode — Coventry → London Euston

![Route mode from Coventry to London Euston, platform board design](docs/screenshots/route-coventry-euston-board.png)

![Route mode from Coventry to London Euston, web dashboard, light mode](docs/screenshots/route-coventry-euston-web-light.png)

![Route mode from Coventry to London Euston, web dashboard, dark mode](docs/screenshots/route-coventry-euston-web-dark.png)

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

## Project brief

This app was built by Claude from the following original request:

> create an app that runs using docker under wsl2 - it should be able to retrieve live uk
> train timetables and display them in 3 modes:
>
> 1) as a single train platform display e.g. platform 1 from Coventry - next 3 trains to
> depart showing current time, destination, and latest estimated departure time and
> estimated arrival time
>
> 2) as a single train station display e.g. all platforms from Coventry - next 3 trains to
> depart showing current time, destination, and latest estimated departure time and
> estimated arrival time
>
> 3) as a single train display e.g. from departing station to arrival station e.g.
> Coventry to Birmingham New Street - next 3 trains to depart showing current time,
> destination, and latest estimated departure time and estimated arrival time
>
> The app UI display should offer 2 designs:
>
> a) should reflect what passengers see on train platforms
>
> b) should have a user friendly light and dark mode web design

Before implementing, Claude asked two clarifying questions:

**Which live UK train data source should the app use?**
Options were the official National Rail LDBWS feed via Rail Data Marketplace (requires
registering for a free API key) or the Huxley2 public proxy (no signup required, but an
unofficial community service with no uptime guarantee).
→ **Answered: Huxley2 public proxy (no signup)**

**Tech stack for the app?**
Options were a Node.js/TypeScript backend with a React frontend, a Python (FastAPI)
backend with a React frontend, or a custom stack.
→ **Answered: Node.js/TypeScript backend + React frontend**

### Follow-up: additional modes

After the initial build, the user asked:

> in addition to station, route and platform, what other modes make sense?

Claude suggested three additions that reuse the existing Huxley2 data:

1. An **arrivals board** (mirrors the departures logic, using Huxley2's `/arrivals`
   endpoint)
2. A **multi-board wall display** tiling several boards on one screen, for an always-on
   wall-mounted setup
3. Surfacing **National Rail service alert messages** (already present in Huxley2's board
   responses but previously unused)

The user replied:

> add all suggestions, update screenshots, readme.md, the create PR and merge it

All three were implemented: Arrivals mode, the `/wall` multi-board display, and service
alert banners shown above any board.
