const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const FX_URL = 'https://api.frankfurter.dev/v1/latest';
const TIMEOUT_MS = 12000;

async function requestJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`.trim());
    return await res.json();
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('request timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Live current weather for every hub in a single Open-Meteo batch request.
 * Returns { [hubId]: { tempC, windKmh } }.
 */
export async function fetchWeather(hubs) {
  const lat = hubs.map((h) => h.lat).join(',');
  const lng = hubs.map((h) => h.lng).join(',');
  const url =
    `${WEATHER_URL}?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,wind_speed_10m&wind_speed_unit=kmh&temperature_unit=celsius`;

  const data = await requestJson(url);
  const list = Array.isArray(data) ? data : [data];
  const out = {};
  hubs.forEach((hub, i) => {
    const current = list[i] && list[i].current;
    if (current && Number.isFinite(current.temperature_2m) && Number.isFinite(current.wind_speed_10m)) {
      out[hub.id] = {
        tempC: current.temperature_2m,
        windKmh: current.wind_speed_10m
      };
    }
  });
  if (Object.keys(out).length === 0) throw new Error('no weather values returned');
  return out;
}

/**
 * Live USD foreign-exchange rates from the ECB (via Frankfurter).
 * Returns { base, date, rates: { [currency]: number } }.
 */
export async function fetchFx(hubs) {
  const symbols = [...new Set(hubs.map((h) => h.currency))].filter((c) => c !== 'USD');
  const url = `${FX_URL}?base=USD&symbols=${symbols.join(',')}`;
  const data = await requestJson(url);
  if (!data || typeof data !== 'object' || !data.rates) throw new Error('no FX rates returned');
  return { base: data.base || 'USD', date: data.date || null, rates: data.rates };
}
