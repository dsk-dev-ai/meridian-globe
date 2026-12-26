import Globe from 'globe.gl';
import { HUBS, REGIONS, OPEN_COLOR, CLOSED_COLOR } from './hubs.js';
import {
  computeStatuses,
  partsInTz,
  overlapWindow,
  localTimeLabel,
  formatUtcClock,
  formatDateLabel
} from './time.js';
import { fetchWeather, fetchFx } from './api.js';
import './style.css';

const $ = (id) => document.getElementById(id);

const globeEl = $('globe');
const starsEl = $('stars');
const utcClockEl = $('utc-clock');
const searchEl = $('search');
const regionEl = $('region-filter');
const statusEl = $('status-filter');
const refreshBtn = $('refresh');
const baseEl = $('base-select');
const overlapListEl = $('overlap-list');
const overlapPanel = $('overlap-panel');
const overlapToggle = $('overlap-toggle');
const detailPanel = $('detail-panel');
const detailBody = $('detail-body');
const detailClose = $('detail-close');
const chipWeather = $('chip-weather');
const chipFx = $('chip-fx');
const lastUpdatedEl = $('last-updated');
const loadingEl = $('loading');
const emptyState = $('empty-state');
const emptyClear = $('empty-clear');

const state = {
  selectedId: null,
  region: 'All regions',
  status: 'all',
  search: '',
  baseId: 'new-york',
  weather: {},
  weatherError: null,
  fx: { base: 'USD', rates: {}, date: null },
  fxLoaded: false,
  fxError: null,
  lastUpdated: null,
  statuses: {},
  labelsVisible: false,
  globeReady: false,
  dataReady: false,
  loadingHidden: false
};

/* ------------------------------------------------------------------ */
/* Starfield                                                           */
/* ------------------------------------------------------------------ */

function drawStars() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  starsEl.width = Math.floor(w * dpr);
  starsEl.height = Math.floor(h * dpr);
  starsEl.style.width = `${w}px`;
  starsEl.style.height = `${h}px`;

  const ctx = starsEl.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const count = Math.max(160, Math.floor((w * h) / 8500));
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = Math.random() * 1.15 + 0.15;
    const a = Math.random() * 0.55 + 0.12;
    const tint = Math.random();
    const color =
      tint > 0.82 ? `rgba(150, 215, 255, ${a})` : tint < 0.12 ? `rgba(196, 180, 255, ${a})` : `rgba(255, 255, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

/* ------------------------------------------------------------------ */
/* 3D globe                                                            */
/* ------------------------------------------------------------------ */

const globe = new Globe(globeEl)
  .width(window.innerWidth)
  .height(window.innerHeight)
  .globeImageUrl('./earth.jpg')
  .backgroundColor('rgba(0,0,0,0)')
  .showAtmosphere(true)
  .atmosphereColor('#2f9bff')
  .atmosphereAltitude(0.2)
  .pointLat((d) => d.lat)
  .pointLng((d) => d.lng)
  .pointColor((d) => (d.open ? OPEN_COLOR : CLOSED_COLOR))
  .pointAltitude((d) => (d.id === state.selectedId ? 0.06 : 0.018))
  .pointRadius((d) => (d.id === state.selectedId ? 0.5 : 0.28))
  .pointResolution(18)
  .pointLabel((d) => `${d.flag} ${d.city} — ${d.open ? 'Open now' : 'After hours'}`)
  .pointsMerge(false)
  .pointsTransitionDuration(350)
  .onPointClick((d) => selectHub(d.id))
  .labelLat((d) => d.lat)
  .labelLng((d) => d.lng)
  .labelText((d) => d.city)
  .labelColor((d) => (d.open ? '#c4ffe9' : '#ffd6dc'))
  .labelSize((d) => (d.id === state.selectedId ? 0.72 : 0.5))
  .labelDotRadius(0.001)
  .labelAltitude(0.03)
  .labelResolution(2)
  .onLabelClick((d) => selectHub(d.id))
  .ringLat((d) => d.lat)
  .ringLng((d) => d.lng)
  .ringAltitude(0.006)
  .ringColor((d) => (t) =>
    d.open ? `rgba(64, 255, 181, ${0.6 * (1 - t)})` : `rgba(255, 90, 117, ${0.5 * (1 - t)})`
  )
  .ringMaxRadius(2.6)
  .ringPropagationSpeed(1.8)
  .ringRepeatPeriod(1500)
  .ringResolution(32);

const controls = globe.controls();
controls.autoRotate = true;
controls.autoRotateSpeed = 0.32;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 130;
controls.maxDistance = 560;
controls.addEventListener('start', () => {
  controls.autoRotate = false;
});
controls.addEventListener('change', () => {
  const alt = globe.pointOfView().altitude;
  const show = alt <= 1.95;
  if (show !== state.labelsVisible) {
    state.labelsVisible = show;
    syncGlobe();
  }
});

globe.pointOfView({ lat: 20, lng: 6, altitude: 2.35 }, 0);

if (typeof globe.onGlobeReady === 'function') {
  globe.onGlobeReady(() => {
    state.globeReady = true;
    maybeHideLoading();
  });
} else {
  state.globeReady = true;
}

/* ------------------------------------------------------------------ */
/* Derived data                                                        */
/* ------------------------------------------------------------------ */

function visibleHubs() {
  const q = state.search.trim().toLowerCase();
  return HUBS.filter((hub) => {
    if (state.region !== 'All regions' && hub.region !== state.region) return false;
    const isOpen = !!state.statuses[hub.id]?.open;
    if (state.status === 'open' && !isOpen) return false;
    if (state.status === 'closed' && isOpen) return false;
    if (q) {
      const haystack = `${hub.city} ${hub.country} ${hub.currency} ${hub.tz} ${hub.region}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  }).map((hub) => ({ ...hub, open: !!state.statuses[hub.id]?.open }));
}

function syncGlobe() {
  const visible = visibleHubs();
  const labelData = visible.filter((h) => state.labelsVisible || h.id === state.selectedId);
  globe.pointsData(visible).labelsData(labelData).ringsData(visible);
  if (emptyState) emptyState.classList.toggle('hidden', visible.length > 0);
}

function fxInfo(currency) {
  if (currency === 'USD') {
    return { ok: true, value: '1.0000', note: 'base currency' };
  }
  if (state.fxError) {
    return { ok: false, value: '—', note: `FX unavailable — ${state.fxError}` };
  }
  const rate = state.fx.rates?.[currency];
  if (Number.isFinite(rate)) {
    return { ok: true, value: rate.toFixed(4), note: `1 USD → ${currency} · ECB ${state.fx.date || ''}`.trim() };
  }
  if (state.fxLoaded) {
    return { ok: false, value: '—', note: `${currency} is not published by the ECB` };
  }
  return { ok: false, value: '…', note: 'loading FX…' };
}

function fmtHours(hours) {
  if (hours <= 0) return '0h';
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function renderDetail() {
  const hub = HUBS.find((h) => h.id === state.selectedId);
  if (!hub) {
    detailPanel.classList.add('hidden');
    return;
  }
  detailPanel.classList.remove('hidden');
  const st = state.statuses[hub.id];
  const now = new Date();
  const p = partsInTz(now, hub.tz);
  const weather = state.weather[hub.id];
  const fx = fxInfo(hub.currency);
  const base = HUBS.find((h) => h.id === state.baseId) || HUBS[0];
  const ov = base.id === hub.id ? null : overlapWindow(now, base.tz, hub.tz);

  const weatherValue = weather ? `${weather.tempC.toFixed(1)}°C` : '—';
  const weatherSub = weather
    ? `wind ${weather.windKmh.toFixed(0)} km/h`
    : state.weatherError
      ? `Unavailable — ${state.weatherError}`
      : 'loading weather…';

  const overlapValue = base.id === hub.id ? 'Your base' : fmtHours(ov.hours);
  const overlapSub =
    base.id === hub.id
      ? 'this is your reference city'
      : ov.hours > 0
        ? `${formatDateLabel(ov.start, base.tz)}–${formatDateLabel(ov.end, base.tz)} ${base.city} time`
        : 'no shared workday today';

  detailBody.innerHTML = `
    <div class="detail-head">
      <div class="detail-flag" aria-hidden="true">${hub.flag}</div>
      <div class="detail-titles">
        <div class="detail-city">${hub.city}</div>
        <div class="detail-country">${hub.country} · ${hub.region}</div>
      </div>
    </div>
    <div class="status-pill ${st.open ? 'open' : 'closed'}">
      <i class="dot"></i>${st.open ? 'OPEN NOW' : 'AFTER HOURS'}
      <span class="pill-window">09:00–17:00 local</span>
    </div>
    <div class="detail-grid">
      <div class="stat">
        <span class="stat-label">Local time</span>
        <span class="stat-value mono" id="detail-clock">${localTimeLabel(now, hub.tz)}</span>
        <span class="stat-sub">${hub.tz} · ${p.tzName}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Weather</span>
        <span class="stat-value ${weather ? '' : 'muted'}">${weatherValue}</span>
        <span class="stat-sub ${weather ? '' : 'muted'}">${weatherSub}</span>
      </div>
      <div class="stat">
        <span class="stat-label">FX · USD → ${hub.currency}</span>
        <span class="stat-value mono ${fx.ok ? '' : 'muted'}">${fx.value}</span>
        <span class="stat-sub ${fx.ok ? '' : 'muted'}">${fx.note}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Overlap with ${base.city}</span>
        <span class="stat-value">${overlapValue}</span>
        <span class="stat-sub">${overlapSub}</span>
      </div>
    </div>
    <div class="detail-links">
      <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo ↗</a>
      <a href="https://frankfurter.dev/" target="_blank" rel="noopener">Frankfurter / ECB ↗</a>
    </div>
  `;
}

function renderOverlap() {
  const now = new Date();
  const base = HUBS.find((h) => h.id === state.baseId) || HUBS[0];
  const rows = HUBS.filter((h) => h.id !== base.id)
    .map((hub) => {
      const ov = overlapWindow(now, base.tz, hub.tz);
      return { hub, hours: ov.hours, start: ov.start, end: ov.end, open: !!state.statuses[hub.id]?.open };
    })
    .sort((a, b) => b.hours - a.hours || a.hub.city.localeCompare(b.hub.city));

  overlapListEl.innerHTML = rows
    .map((r) => {
      const hasOverlap = r.hours > 0;
      const selected = r.hub.id === state.selectedId ? 'selected' : '';
      const windowText = hasOverlap
        ? `${fmtHours(r.hours)} · ${formatDateLabel(r.start, base.tz)}–${formatDateLabel(r.end, base.tz)} ${base.city}`
        : 'No overlap today';
      return `
        <button class="overlap-row ${selected}" data-id="${r.hub.id}" type="button">
          <span class="row-flag" aria-hidden="true">${r.hub.flag}</span>
          <span class="row-main">
            <span class="row-city">${r.hub.city}</span>
            <span class="row-sub">${windowText}</span>
          </span>
          <span class="row-side">
            <span class="row-clock mono" data-tz="${r.hub.tz}">${localTimeLabel(now, r.hub.tz)}</span>
            <span class="row-badge ${r.open ? 'open' : 'closed'}">${r.open ? 'Open' : 'Closed'}</span>
          </span>
        </button>`;
    })
    .join('');

  overlapListEl.querySelectorAll('.overlap-row').forEach((btn) => {
    btn.addEventListener('click', () => selectHub(btn.dataset.id));
  });
}

function renderChips() {
  if (state.weatherError) {
    chipWeather.textContent = 'Weather · error';
    chipWeather.className = 'chip err';
    chipWeather.title = state.weatherError;
  } else if (state.dataReady) {
    chipWeather.textContent = 'Weather · live';
    chipWeather.className = 'chip ok';
    chipWeather.title = 'Open-Meteo current conditions';
  }

  if (state.fxError) {
    chipFx.textContent = 'FX · error';
    chipFx.className = 'chip err';
    chipFx.title = state.fxError;
  } else if (state.fxLoaded) {
    chipFx.textContent = `FX · live${state.fx.date ? ` ${state.fx.date.slice(5)}` : ''}`;
    chipFx.className = 'chip ok';
    chipFx.title = 'ECB reference rates via Frankfurter';
  }

  lastUpdatedEl.textContent = state.lastUpdated
    ? `Updated ${formatUtcClock(new Date(state.lastUpdated))} UTC`
    : 'Updated —';
}

function renderAll() {
  state.statuses = computeStatuses(new Date(), HUBS);
  syncGlobe();
  renderOverlap();
  renderDetail();
  renderChips();
}

function updateLiveClocks(now) {
  utcClockEl.textContent = formatUtcClock(now);
  const detailClock = $('detail-clock');
  if (detailClock && state.selectedId) {
    const hub = HUBS.find((h) => h.id === state.selectedId);
    if (hub) detailClock.textContent = localTimeLabel(now, hub.tz);
  }
  overlapListEl.querySelectorAll('.row-clock').forEach((el) => {
    el.textContent = localTimeLabel(now, el.dataset.tz);
  });
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function selectHub(id) {
  const hub = HUBS.find((h) => h.id === id);
  if (!hub) return;
  state.selectedId = id;
  controls.autoRotate = false;
  globe.pointOfView({ lat: hub.lat, lng: hub.lng, altitude: 1.75 }, 900);
  detailPanel.classList.remove('hidden');
  syncGlobe();
  renderDetail();
  renderOverlap();
}

function closeDetail() {
  state.selectedId = null;
  detailPanel.classList.add('hidden');
  syncGlobe();
  renderOverlap();
}

async function loadData() {
  refreshBtn.classList.add('spinning');
  const [weatherResult, fxResult] = await Promise.allSettled([fetchWeather(HUBS), fetchFx(HUBS)]);

  state.weather = {};
  state.weatherError = null;
  if (weatherResult.status === 'fulfilled') {
    state.weather = weatherResult.value;
  } else {
    state.weatherError = weatherResult.reason?.message || 'request failed';
  }

  if (fxResult.status === 'fulfilled') {
    state.fx = fxResult.value;
    state.fxLoaded = true;
    state.fxError = null;
  } else {
    state.fx = { base: 'USD', rates: {}, date: null };
    state.fxLoaded = false;
    state.fxError = fxResult.reason?.message || 'request failed';
  }

  state.lastUpdated = Date.now();
  state.dataReady = true;
  renderAll();
  refreshBtn.classList.remove('spinning');
  maybeHideLoading();
}

function maybeHideLoading() {
  if (state.loadingHidden) return;
  if (!(state.globeReady && state.dataReady)) return;
  state.loadingHidden = true;
  loadingEl.classList.add('done');
  window.__meridianReady = true;
  setTimeout(() => loadingEl.remove(), 600);
}

/* ------------------------------------------------------------------ */
/* Wiring                                                              */
/* ------------------------------------------------------------------ */

function populateControls() {
  regionEl.innerHTML = REGIONS.map((r) => `<option value="${r}">${r}</option>`).join('');
  baseEl.innerHTML = HUBS.map(
    (h) => `<option value="${h.id}">${h.flag} ${h.city}</option>`
  ).join('');
  baseEl.value = state.baseId;
}

searchEl.addEventListener('input', () => {
  state.search = searchEl.value;
  syncGlobe();
});

regionEl.addEventListener('change', () => {
  state.region = regionEl.value;
  syncGlobe();
});

statusEl.addEventListener('change', () => {
  state.status = statusEl.value;
  syncGlobe();
});

baseEl.addEventListener('change', () => {
  state.baseId = baseEl.value;
  renderOverlap();
  renderDetail();
});

refreshBtn.addEventListener('click', () => loadData());
detailClose.addEventListener('click', () => closeDetail());
if (emptyClear) {
  emptyClear.addEventListener('click', () => {
    state.search = '';
    state.region = 'All regions';
    state.status = 'all';
    searchEl.value = '';
    regionEl.value = 'All regions';
    statusEl.value = 'all';
    syncGlobe();
  });
}
overlapToggle.addEventListener('click', () => {
  const collapsed = overlapPanel.classList.toggle('collapsed');
  overlapToggle.setAttribute('aria-label', collapsed ? 'Expand overlap panel' : 'Collapse overlap panel');
  overlapToggle.title = collapsed ? 'Expand' : 'Collapse';
});

window.addEventListener('resize', () => {
  globe.width(window.innerWidth).height(window.innerHeight);
  drawStars();
});

function tick() {
  const now = new Date();
  updateLiveClocks(now);
  const next = computeStatuses(now, HUBS);
  let statusChanged = false;
  for (const id in next) {
    if (state.statuses[id] && state.statuses[id].open !== next[id].open) {
      statusChanged = true;
      break;
    }
  }
  state.statuses = next;
  if (statusChanged) {
    syncGlobe();
    renderOverlap();
    renderDetail();
  }
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

drawStars();
populateControls();
state.statuses = computeStatuses(new Date(), HUBS);
syncGlobe();
renderOverlap();
renderChips();
updateLiveClocks(new Date());
setInterval(tick, 1000);
loadData();
setTimeout(maybeHideLoading, 9000);

window.__meridian = { state, globe, selectHub, loadData };
