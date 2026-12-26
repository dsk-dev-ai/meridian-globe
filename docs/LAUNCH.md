# MERIDIAN — Launch Kit

A practical playbook for getting MERIDIAN in front of people. Use the hooks that feel natural; don't spam every channel at once.

## Links to share

- Live demo: https://dsk-dev-ai.github.io/meridian-globe/
- Repo: https://github.com/dsk-dev-ai/meridian-globe
- Demo GIF: `docs/demo.gif`
- Social preview image: `https://dsk-dev-ai.github.io/meridian-globe/og.webp`

## One-liners

- "A 3D globe that shows which cities are actually working right now."
- "Find the best time to work with anyone on Earth — on a live 3D globe."
- "Who's open for business right now? Spin the planet and see."
- "A live command center for Earth's markets, weather, FX and work hours."

## Show HN

**Title:** Show HN: MERIDIAN – a 3D globe showing which cities are working right now

**Body:**

> I built a small dashboard that answers a question remote teams ask constantly: is it a good time to reach this city?
>
> It renders a 3D Earth with 16 hubs. Each hub shows live open/after-hours status (Mon–Fri 09:00–17:00 local, DST-aware), current weather from Open-Meteo, and USD FX from the ECB via Frankfurter. Pick your base city and it ranks every hub by how many hours your workdays overlap, with the exact shared window.
>
> No API keys, no backend; everything runs in the browser. If a source fails or a currency isn't published by the ECB (e.g. AED), it says so instead of guessing.
>
> Live demo: https://dsk-dev-ai.github.io/meridian-globe/
> Source (MIT): https://github.com/dsk-dev-ai/meridian-globe
>
> Happy to answer questions about the timezone/overlap math or the globe rendering.

## Reddit

### r/webdev

**Title:** I built a 3D globe dashboard that shows which cities are open for business right now

Body: short story, what it uses (`globe.gl` + Three.js, Open-Meteo, Frankfurter/ECB, native `Intl` timezone math), what was tricky (DST + half-hour offsets + workday overlap), demo + repo links, ask for feedback. Include the GIF.

### r/InternetIsBeautiful

**Title:** A live 3D globe showing which cities are in working hours right now

Body: one or two sentences, link directly to the live demo.

### r/SideProject

**Title:** MERIDIAN — a 3D globe for finding the best time to work with anyone on Earth

Body: problem, solution, what's next, links.

## X / Twitter

**Post:**

> Which cities are actually working right now?
>
> I built MERIDIAN: a live 3D globe with real-time market hours, weather, USD FX, and a workday-overlap finder for remote teams.
>
> No API keys. No backend. MIT.
>
> Demo: https://dsk-dev-ai.github.io/meridian-globe/
> Repo: https://github.com/dsk-dev-ai/meridian-globe

Attach `docs/demo.gif`. Reply with a screenshot of a selected hub to show the detail card.

## Product Hunt

- **Tagline:** The planet's live command center for markets, cities and work hours.
- **Description:** 3D Earth with 16 global hubs, live market status, weather, FX and a workday-overlap finder. Runs entirely in your browser with no API keys.
- **First comment:** Explain the inspiration, the data sources, and invite feedback on which hubs to add next.

## Timing and follow-through

- Tuesday–Thursday, morning US time tends to work well for developer launches.
- Post the live demo first, repo second. Reply to every comment quickly on launch day.
- If a post gains traction, follow up with a short "what I learned building this" post (timezone edge cases, globe performance, zero-key data sources).
- Add new hubs and improvements based on repeated feedback rather than guessing.

## Possible next steps (traction -> value)

- Shareable URL state (selected hub, base city, filters)
- Embeddable widget for team dashboards
- DSH (DeepSeek Harness) plugin wrapper
- Hosted team version with custom hubs, saved bases, and alerting
- Sponsorships / "add your city" contributions

Keep claims honest: the demo shows real live data, and weekend screenshots correctly show hubs as after hours.
