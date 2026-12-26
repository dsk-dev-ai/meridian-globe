# I Built a 3D Globe That Shows Which Cities Are Actually Working Right Now

### A live command center for Earth's markets, weather, FX and work hours — with zero API keys and zero backend.

*[Upload `docs/demo.gif` here. Caption: MERIDIAN in action — spin the globe, zoom into a city, and watch its live market status, weather, FX and workday overlap appear.]*

It's 3 p.m. in London, 10 a.m. in New York, and already tomorrow in Tokyo. If you work with people across time zones, you know the ritual: open a world clock, count on your fingers, check a calendar, and still wonder whether anyone will actually answer.

I wanted a single answer to a simple question: **who is actually working right now?**

So I built **MERIDIAN** — an interactive 3D globe that turns the planet into a live ops dashboard.

**Live demo:** https://dsk-dev-ai.github.io/meridian-globe/
**Source code (MIT):** https://github.com/dsk-dev-ai/meridian-globe

---

## What MERIDIAN does

MERIDIAN puts 16 global hubs on a real 3D Earth: New York, San Francisco, Toronto, São Paulo, London, Paris, Berlin, Zurich, Amsterdam, Dubai, Mumbai, Singapore, Hong Kong, Seoul, Tokyo and Sydney.

At a glance you can see:

- **Open or after hours** — each hub follows a Mon–Fri 09:00–17:00 local workday, computed with the browser's native `Intl` timezone math, DST included.
- **Live weather** — current temperature and wind speed from Open-Meteo.
- **Live USD exchange rates** — ECB reference rates via Frankfurter.
- **Workday overlap** — pick your base city and see which cities share working hours with you, plus the exact shared window in your local time.
- **Filters and search** — narrow by region or status, or search by city, country, currency or timezone.

Click any hub and a detail card opens with its local clock, market status, weather, FX rate versus the US dollar and overlap with your base.

*[Upload `docs/zoom.webp` here. Caption: Zoom in and labels appear; click a hub for the live detail card.]*

Better yet: there are **no API keys, no backend, and no fake data**. Everything runs in the browser.

---

## The feature I didn't expect to love: Workday Overlap

A world clock tells you what time it is. It doesn't tell you whether a meeting is actually reasonable.

The Workday Overlap panel picks your base city and ranks every other hub by how many hours of today's workday overlap with yours. It also shows the exact shared window. From New York:

- Toronto — 8h (09:00–17:00 New York time)
- São Paulo — 6h (09:00–15:00)
- London — 3h (09:00–12:00)
- Tokyo — no overlap today

That single list answers the real remote-work question faster than any timezone converter.

Under the hood it's refreshingly simple: convert each hub's local 09:00–17:00 workday into a UTC interval for today, then intersect the two intervals. The interesting part is getting "local 09:00" right — which brings us to the hard parts.

---

## Three things that were harder than they looked

**1. Timezones are not fixed offsets.**
You can't store `UTC-5` and call it a day. Daylight saving changes the offset, and it changes on different dates in different countries. I let `Intl.DateTimeFormat` figure out the offset for any IANA timezone at any instant. The overlap logic then works for winter, summer and everything in between.

**2. Some timezones are half an hour off.**
India is UTC+5:30. After that, a "3-hour overlap" can legitimately be "2.5 hours". The math handles it because it never assumes whole-hour offsets.

**3. A dense cluster of labels is unreadable.**
At planetary scale, London, Paris, Berlin, Zurich and Amsterdam sit almost on top of each other. Showing every city name all the time turned into visual noise. MERIDIAN now hides labels at world view and reveals them only as you zoom in, while always labeling the selected hub. The result is a clean globe up close and a useful one when you zoom.

---

## Honest data, including the awkward parts

Live dashboards love to pretend everything is fine. I took the opposite approach.

- If Open-Meteo or Frankfurter fails, the UI says so clearly and shows dashes instead of invented values.
- The ECB does not publish an AED rate, so Dubai's FX card says so explicitly rather than showing a made-up peg.
- ECB rates are published on business days only, so the FX card shows the actual rate date. On weekends it can lag by a day or two.
- The demo screenshot was captured on a Saturday — so every hub correctly shows **After hours**. They turn green automatically when each city's Monday morning arrives.

That honesty is easy when the data sources are this good: Open-Meteo (CC BY 4.0) for weather and the European Central Bank's reference rates via Frankfurter for FX. Both are free, keyless and CORS-friendly, which is what makes a purely client-side app possible.

---

## How it's built

The stack is deliberately small:

- **Vite** for the dev server and production build
- **globe.gl** and **three.js** for the 3D Earth, markers, pulsing rings and labels
- **Vanilla JavaScript** for state, rendering and live clocks — no framework needed
- **`Intl.DateTimeFormat`** for every bit of timezone math
- **Open-Meteo** and **Frankfurter** for live data

The project structure is equally small:

```
src/
  main.js    globe setup, panels, filters, live tick
  hubs.js    the 16 hubs + regions + colors
  time.js    timezone helpers, market hours, overlap math
  api.js     Open-Meteo + Frankfurter fetch wrappers
test/
  time.test.mjs  deterministic tests for market hours and overlap
```

The market-hours and overlap logic has its own tests covering DST, weekends, half-hour offsets and a few known city pairs. The production bundle is a static folder that can be hosted anywhere.

One more detail: the whole app started as an idea in the **DeepSeek Harness Toolkit** — a "GlobalHub 3D" plugin concept. I rebuilt it as a standalone web app first because that version runs anywhere and can later be wrapped as a plugin panel.

---

## Try it, then tell me what to add

- **Live demo:** https://dsk-dev-ai.github.io/meridian-globe/
- **GitHub (MIT):** https://github.com/dsk-dev-ai/meridian-globe
- **Release v1.0.0:** https://github.com/dsk-dev-ai/meridian-globe/releases/tag/v1.0.0

If this is useful to you, a star on GitHub helps others find it. And if you have a city that must be on the globe — or a feature that would make it part of your daily workflow — tell me in the responses. I'm particularly curious about which hubs to add next and whether a shareable URL state or an embeddable team widget would be most useful.

---

*Built with globe.gl, three.js and Vite. Data: Open-Meteo (CC BY 4.0) and ECB reference rates via Frankfurter.*

**Tags:** Web Development, JavaScript, Open Source, 3D, Remote Work
