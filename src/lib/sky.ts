// Where the hero's red disc sits, based on the time in Indore (IST), wherever
// the visitor is. By day it is the sun, following an arc between today's real
// sunrise and sunset; by night it is the moon, showing the real moon phase.

const LAT = 22.72; // Indore
const LON = 75.86;
const IST_MERIDIAN = 82.5; // IST is UTC+5:30, i.e. the 82.5°E meridian

const rad = (d: number) => (d * Math.PI) / 180;

/** Minutes since midnight in IST, and the day of the year, for a given instant. */
function istClock(date: Date) {
  const ist = new Date(date.getTime() + (5.5 * 60 + date.getTimezoneOffset()) * 60_000);
  const start = new Date(ist.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((ist.getTime() - start.getTime()) / 86_400_000);
  return { minutes: ist.getHours() * 60 + ist.getMinutes() + ist.getSeconds() / 60, dayOfYear };
}

/** Sunrise and sunset in IST minutes (accurate to a few minutes; standard solar formulas). */
export function sunTimes(dayOfYear: number) {
  const decl = 23.44 * Math.sin(rad((360 / 365) * (dayOfYear - 81)));
  const cosH = -Math.tan(rad(LAT)) * Math.tan(rad(decl));
  const halfDay = (Math.acos(Math.max(-1, Math.min(1, cosH))) * 180) / Math.PI / 15; // hours
  const b = rad((360 / 364) * (dayOfYear - 81));
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // minutes
  const solarNoon = 12 * 60 + (IST_MERIDIAN - LON) * 4 - equationOfTime;
  // -0.83° refraction/disc correction ≈ 4 extra minutes either side
  return { sunrise: solarNoon - halfDay * 60 - 4, sunset: solarNoon + halfDay * 60 + 4 };
}

/** Moon phase: 0 = new, 0.5 = full, from the mean synodic month. */
export function moonPhase(date: Date) {
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000; // a known new moon
  const p = (days / 29.530588853) % 1;
  return p < 0 ? p + 1 : p;
}

export type Sky = {
  /** true while the sun is up in Indore */
  day: boolean;
  /** 0 at rise, 1 at set, for whichever body is up */
  progress: number;
  /** 0 by day, 1 at night, easing over the hour around sunrise and sunset */
  night: number;
  moonPhase: number;
  minutes: number;
};

/** Optional preview: add ?sky=21:30 to the URL to see the sky at that IST time. */
function previewMinutes(): number | null {
  if (typeof window === "undefined") return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(new URLSearchParams(window.location.search).get("sky") ?? "");
  return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : null;
}

export function skyNow(date = new Date()): Sky {
  const clock = istClock(date);
  const dayOfYear = clock.dayOfYear;
  const minutes = previewMinutes() ?? clock.minutes;
  const { sunrise, sunset } = sunTimes(dayOfYear);
  const day = minutes >= sunrise && minutes < sunset;
  let progress: number;
  if (day) progress = (minutes - sunrise) / (sunset - sunrise);
  else {
    const nightLength = 1440 - (sunset - sunrise);
    const sinceSet = minutes >= sunset ? minutes - sunset : minutes + 1440 - sunset;
    progress = sinceSet / nightLength;
  }
  const edge = (m: number) => Math.max(0, Math.min(1, (m + 30) / 60)); // 0 → 1 across ±30 min
  const night = 1 - Math.min(edge(minutes - sunrise), 1 - edge(minutes - sunset));
  return { day, progress, night, moonPhase: moonPhase(date), minutes };
}

/** Position of the disc in the hero (0–1 from bottom-left), kept clear of the text. */
export function discPosition(progress: number, narrow: boolean) {
  const arc = Math.sin(Math.PI * progress);
  return narrow
    ? { x: 0.5 + 0.45 * progress, y: 0.24 + 0.17 * arc }
    : { x: 0.56 + 0.4 * progress, y: 0.5 + 0.34 * arc };
}
