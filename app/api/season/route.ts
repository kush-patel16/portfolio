import { cacheLife } from "next/cache";
import { calendarTheme, pickTheme } from "@/app/season-theme";

// Current weather for a place, from Open-Meteo (free, no key). Cached per
// rounded location so nearby visitors share one lookup.
async function weatherAt(lat: number, lon: number) {
  "use cache";
  cacheLife({ stale: 900, revalidate: 1800, expire: 3600 });
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`,
    { signal: AbortSignal.timeout(3000) },
  );
  if (!res.ok) throw new Error(`Open-Meteo replied ${res.status}`);
  const data = await res.json();
  return { weatherCode: Number(data.current?.weather_code), tempC: Number(data.current?.temperature_2m) };
}

// Tells the page which seasonal look to show for this visitor.
// The visitor's rough position comes from the headers Vercel adds from their IP
// address, so there is no browser location prompt. Only the position, rounded
// to about 11 km, is sent to the weather service; the IP address never is.
export async function GET(request: Request) {
  const latHeader = request.headers.get("x-vercel-ip-latitude");
  const lonHeader = request.headers.get("x-vercel-ip-longitude");
  const lat = Math.round(Number(latHeader) * 10) / 10;
  const lon = Math.round(Number(lonHeader) * 10) / 10;
  const headers = { "Cache-Control": "private, max-age=900" };

  // No usable position (local development, or the header is missing): the browser uses its own calendar
  if (!latHeader || !lonHeader || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ theme: null, source: "none" }, { headers });
  }

  const month = new Date().getUTCMonth();
  try {
    const weather = await weatherAt(lat, lon);
    return Response.json({ theme: pickTheme({ month, lat, ...weather }), source: "weather" }, { headers });
  } catch (err) {
    console.error("Season: weather lookup failed, using the calendar", err);
    return Response.json({ theme: calendarTheme(month, lat), source: "date" }, { headers });
  }
}
