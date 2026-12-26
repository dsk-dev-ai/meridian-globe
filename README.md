# MERIDIAN

### A 3D real-time command center for Earth's markets, cities & work hours.

[![Live demo](https://img.shields.io/badge/live%20demo-online-38e1ff?style=flat-square)](https://dsk-dev-ai.github.io/meridian-globe/)
[![License: MIT](https://img.shields.io/badge/license-MIT-35e6a0?style=flat-square)](LICENSE)
[![No API keys](https://img.shields.io/badge/API%20keys-none-8b7bff?style=flat-square)](#data-sources)
[![Built with globe.gl](https://img.shields.io/badge/built%20with-globe.gl-38e1ff?style=flat-square)](https://globe.gl)

**Which cities are actually at work right now?** MERIDIAN turns the planet into a live ops dashboard: an interactive 3D globe with 16 global hubs, real-time market hours, live weather, live USD exchange rates, and a **Workday Overlap** finder that tells you the best time to work with anyone on Earth.

No API keys. No backend. No fake data.

![MERIDIAN demo — rotating 3D globe, zooming into London, live detail card](docs/demo.gif)

[Open the live demo](https://dsk-dev-ai.github.io/meridian-globe/)

> Demo captured on a Saturday, so every hub is correctly marked **After hours**. Statuses turn green automatically during each city's local Mon–Fri 09:00–17:00 workday.

---

## Why MERIDIAN

Remote teams and global traders constantly ask the same question: *"Is it a good time to reach this city?"* MERIDIAN answers it visually:

- Spin a real 3D Earth and see every hub's live state at a glance.
- Click any hub for local time, market status, weather, currency rate and shared work hours.
- Pick your own base city and instantly see which cities overlap with your 09:00–17:00 workday and the exact shared window.
- Everything is powered by free, keyless public APIs and native browser timezone math.

## Features

- **Interactive 3D globe** — `globe.gl` + `three.js`, drag to rotate, scroll to zoom, smooth camera fly-to on selection.
- **16 global hubs** — New York, San Francisco, Toronto, São Paulo, London, Paris, Berlin, Zurich, Amsterdam, Dubai, Mumbai, Singapore, Hong Kong, Seoul, Tokyo and Sydney at exact coordinates.
- **Live market hours** — Mon–Fri 09:00–17:00 local time, computed with the native `Intl` API (DST-aware, no hard-coded offsets).
- **Live weather** — current temperature and wind speed from [Open-Meteo](https://open-meteo.com/), fetched in one batch request for all hubs.
- **Live FX rates** — USD exchange rates from the European Central Bank via [Frankfurter](https://frankfurter.dev/).
- **Workday Overlap finder** — choose your base; hubs are ranked by shared working hours, with the exact overlap window in your local time.
- **Zoom-aware labels** — clean glowing markers at planetary scale; city names appear as you zoom in, plus the selected hub is always labeled.
- **Filters & search** — filter by region, open/after-hours status, or search by city, country, currency or timezone.
- **Auto-refresh** — local clocks tick every second; a refresh button re-pulls weather and FX; statuses flip automatically when a market opens or closes.
- **Honest failure states** — if a data source fails or a currency is not published (ECB does not publish AED), the UI says so instead of inventing values.
- **Polished dark ops UI** — glassmorphic panels, starfield, responsive layout.

### Screenshots

**World view**

![MERIDIAN — global ops command center](docs/hero.webp)

**Zoomed-in view**

![MERIDIAN — zoomed into Europe](docs/zoom.webp)

## Quick start

Requires Node.js 20.19+ (developed on Node 24).

```bash
git clone https://github.com/dsk-dev-ai/meridian-globe.git
cd meridian-globe
npm install
npm run dev
```

Open the printed local URL. Production build:

```bash
npm run build
npm run preview
```

Run the timezone / overlap test suite:

```bash
npm test
```

## Data sources

| Data | Source | Key required |
| --- | --- | --- |
| Local time & market hours | Browser `Intl.DateTimeFormat` + native timezone math | None |
| Weather (temperature, wind) | [Open-Meteo](https://open-meteo.com/) | None |
| USD FX rates | [Frankfurter](https://frankfurter.dev/) / European Central Bank reference rates | None |

Notes:

- **Open-Meteo** data is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribution is included in the UI.
- **ECB reference rates** are published on business days only, so the FX date can lag on weekends/holidays. The UI shows the actual ECB date.
- **AED** is not published by the ECB; Dubai's FX card explicitly reports that instead of showing a made-up peg.
- Weather and FX are fetched directly from the browser (both APIs send permissive CORS headers). No proxy or secrets are needed.

## Hubs included

| Region | Hubs |
| --- | --- |
| North America | New York, San Francisco, Toronto |
| South America | São Paulo |
| Europe | London, Paris, Berlin, Zurich, Amsterdam |
| Middle East | Dubai |
| Asia-Pacific | Mumbai, Singapore, Hong Kong, Seoul, Tokyo, Sydney |

Want to add a city? Add one entry to [`src/hubs.js`](src/hubs.js) — coordinates, IANA timezone and ISO currency code are all that is needed.

## How it works

```
src/
  main.js      globe setup, markers/rings/labels, panels, filters, live tick
  hubs.js      the 16 hubs + region list + status colors
  time.js      timezone helpers, market-hours logic, workday overlap math
  api.js       Open-Meteo + Frankfurter fetch wrappers with timeout/error handling
test/
  time.test.mjs  deterministic checks for market hours and overlap windows
```

The overlap math is deliberately simple and transparent: each hub's local workday (09:00–17:00) is converted to a UTC interval for today, then the two intervals are intersected. Edge cases like half-hour offsets (India) and DST are handled by the timezone helpers, not by fixed UTC offsets.

## Inspired by the DeepSeek Harness Toolkit

This project began from the **GlobalHub 3D** concept brief in the *DeepSeek Harness Toolkit*: a 3D Earth with live market hours, weather and FX. MERIDIAN is an original, framework-agnostic take on that idea — built as a standalone web app that runs anywhere and can later be wrapped as a DeepSeek Harness (DSH) Creator Mode plugin panel.

If you are packaging this for DSH, the UI is already isolated in `index.html` + `src/` and does not depend on any host APIs.

## Roadmap

- Optional DSH plugin wrapper (Host/backend fetch fallback for restrictive runtimes)
- More hubs and user-defined cities
- Crypto / market-open countdown badges
- Shareable URL state (selected hub, base city, filters)
- Screenshot / share card export
- Keyboard navigation and richer accessibility labels

## Contributing

Issues and pull requests are welcome. If MERIDIAN is useful to you, a star helps others find it.

Launch copy and sharing hooks live in [docs/LAUNCH.md](docs/LAUNCH.md).

```bash
npm install
npm test
npm run dev
```

## License

[MIT](LICENSE)
