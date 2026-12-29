// Which seasonal look to show. Pure logic, shared by the server route and the
// browser fallback, and covered by season-theme.test.ts.

export const THEMES = ["winter", "summer", "monsoon"] as const;
export type Theme = (typeof THEMES)[number];

export const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);

// The season by calendar alone, for a month (0 = January) and latitude.
// Near the tropics (which covers most of India) the year runs summer → monsoon →
// winter. Elsewhere there are only two looks to choose from, so the warm half
// of the year (spring and summer) is summer and the cold half is winter. South
// of the equator the calendar is shifted by half a year.
export function calendarTheme(month: number, lat: number): Theme {
  const m = lat < 0 ? (month + 6) % 12 : month;
  if (Math.abs(lat) < 30) {
    if (m >= 2 && m <= 5) return "summer"; // Mar–Jun
    if (m >= 6 && m <= 8) return "monsoon"; // Jul–Sep
    return "winter"; // Oct–Feb
  }
  return m >= 2 && m <= 7 ? "summer" : "winter"; // Mar–Aug warm, Sep–Feb cold
}

// The look for right now. Live weather wins over the calendar when it is
// striking: rain shows rain, snow shows snow, and real heat or frost override
// whatever the month says. `weatherCode` is a WMO code, as Open-Meteo returns.
export function pickTheme(now: { month: number; lat: number; weatherCode?: number; tempC?: number }): Theme {
  const { weatherCode: code, tempC } = now;
  if (code !== undefined && Number.isFinite(code)) {
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "monsoon"; // drizzle, rain, showers, thunderstorm
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "winter"; // snow
  }
  if (tempC !== undefined && Number.isFinite(tempC)) {
    if (tempC <= 3) return "winter";
    if (tempC >= 32) return "summer";
  }
  return calendarTheme(now.month, now.lat);
}
