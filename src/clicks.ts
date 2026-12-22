// How fast the player is clicking, and which clicks count. Nobody keeps up an autoclicker's
// pace, so whoever reaches a speed limit is flagged until they stop for a second, whatever else
// they do. A perfectly even rhythm earns nothing either, unless the mouse moves between the clicks:
// jitter clicking can be very even, but it shakes the mouse. Drag clicking (40 a second in short, uneven bursts) is fine.
// Nobody keeps up a fast pace for long either, so longer stretches have limits too (STAMINA): clicks
// over them simply don't count until there's room again, which leaves a macro no better than an
// active player. Times are the events' own, in ms; the longer stretches go by the clock (`wall`):
// the minute in whole seconds, the rest in whole minutes, so they can be saved and a reload doesn't start them over.

export const BURST_MAX = 60; // counted clicks in any one second
export const LONG_MS = 10_000;
export const LONG_MAX = 300; // counted clicks in any ten seconds
export const EVEN_CLICKS = 40; // this many in a row…
export const EVEN = 0.05; // …with gaps that vary less than this (standard deviation / average)
export const UNEVEN_CLICKS = 10; // it's over once the last ten…
export const UNEVEN = 0.1; // …vary more than this,
export const MINUTE_MAX = 1300; // counted clicks in any one minute (over 20 a second: a butterfly clicker can do 20)
/** The longer stretches: [minutes, counted clicks at most], counted by the clock's whole minutes. */
export const STAMINA: [number, number][] = [[10, 4800], [60, 14_400]];
export const PAUSE_MS = 1000; // or after a pause
export const MOVING = 0.3; // the mouse counts as moving when this share of the clicks is somewhere new

export type Refusal = 'fast' | 'even' | 'tired';

/** Counted clicks per minute of the clock (Date.now() / 60 000): the last hour, as saved. */
export type ClickMinutes = Record<string, number>;
const KEEP_MINUTES = 60;
/** Counted clicks per second of the clock (Date.now() / 1000): the last minute, as saved. Its first
 *  second is kept whole too, so no stretch of 60 s ever counts more than MINUTE_MAX. */
const KEEP_SECONDS = 61;
export type ClickSeconds = Record<string, number>;

/** How much the gaps between clicks vary, as a share of the average gap. */
function variation(times: number[]): number {
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  if (!(mean > 0)) return 0;
  return Math.sqrt(gaps.reduce((a, g) => a + (g - mean) ** 2, 0) / gaps.length) / mean;
}

interface Click { time: number; moved: boolean }

/** Too even for a hand, and the mouse isn't moving. */
const robotic = (clicks: Click[], limit: number): boolean =>
  variation(clicks.map((c) => c.time)) < limit && clicks.filter((c) => c.moved).length < clicks.length * MOVING;

export function createClicks() {
  let counted: number[] = []; // the last ten seconds' counted clicks
  let perSecond = new Map<number, number>(); // the clock's second → counted clicks, the last minute (and a second)
  let perMinute = new Map<number, number>(); // the clock's minute → counted clicks, the last hour
  let rhythm: Click[] = []; // the last clicks, counted or not
  let even = false; // caught by the rhythm
  let fast = false; // caught by a speed limit
  let refusal: { why: Refusal; at: number } | null = null;

  const speed = (now: number): number => counted.filter((t) => t > now - 1000).length;

  const inLast = (minute: number, minutes: number): number => {
    let n = 0;
    for (const [m, k] of perMinute) if (m > minute - minutes) n += k;
    return n;
  };
  const tired = (minute: number): boolean =>
    [...perSecond.values()].reduce((a, b) => a + b, 0) >= MINUTE_MAX || STAMINA.some(([minutes, max]) => inLast(minute, minutes) >= max);

  /** A click, and whether the mouse moved since the one before: null if it counts, otherwise why it doesn't.
   *  `wall`: the clock's time of it (Date.now()), for the longer stretches. */
  function add(time: number, moved = false, wall = time): Refusal | null {
    if (rhythm.length && time - rhythm[rhythm.length - 1].time >= PAUSE_MS) {
      rhythm = [];
      even = fast = false;
    }
    rhythm.push({ time, moved });
    if (rhythm.length > EVEN_CLICKS) rhythm.shift();
    if (even && !robotic(rhythm.slice(-UNEVEN_CLICKS), UNEVEN)) {
      even = false;
      rhythm = [{ time, moved }];
    } else if (rhythm.length === EVEN_CLICKS && robotic(rhythm, EVEN)) even = true;

    counted = counted.filter((t) => t > time - LONG_MS);
    const minute = Math.floor(wall / 60_000);
    const second = Math.floor(wall / 1000);
    for (const s of perSecond.keys()) if (s <= second - KEEP_SECONDS || s > second) perSecond.delete(s);
    for (const m of perMinute.keys()) if (m <= minute - KEEP_MINUTES || m > minute) perMinute.delete(m);
    if (counted.length >= LONG_MAX || speed(time) >= BURST_MAX) fast = true;
    const why = fast ? 'fast' : even ? 'even' : tired(minute) ? 'tired' : null;
    if (why) refusal = { why, at: time };
    else {
      counted.push(time);
      perMinute.set(minute, (perMinute.get(minute) ?? 0) + 1);
      perSecond.set(second, (perSecond.get(second) ?? 0) + 1);
    }
    return why;
  }

  return {
    add,
    /** The counted clicks per minute of the clock, to save. */
    minutes: (): ClickMinutes => Object.fromEntries(perMinute),
    /** The counted clicks per second of the clock in the last minute, to save. */
    seconds: (): ClickSeconds => Object.fromEntries(perSecond),
    /** Counts from a save; what's older than the stretch it's for (or after `wall`) is left out. */
    restore(minutes: ClickMinutes, wall: number, seconds: ClickSeconds = {}): void {
      perMinute = new Map(Object.entries(cleanMinutes(minutes, wall)).map(([m, k]) => [Number(m), k]));
      perSecond = new Map(Object.entries(cleanSeconds(seconds, wall)).map(([s, k]) => [Number(s), k]));
    },
    /** Counted clicks in the last second. */
    speed,
    /** The speed that may become a record: none while the rhythm is too even, however few clicks there are yet. */
    record: (now: number): number => (fast || even || (rhythm.length > 4 && robotic(rhythm, EVEN)) ? 0 : speed(now)),
    /** Why clicks in the last second didn't count, or null. */
    refused: (now: number): Refusal | null => (refusal && now - refusal.at < 1000 ? refusal.why : null),
  };
}

/** Minute counts from a save, with anything that can't be right left out. */
export function cleanMinutes(raw: unknown, wall: number): ClickMinutes {
  const now = Math.floor(wall / 60_000);
  const out: ClickMinutes = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [m, k] of Object.entries(raw)) {
    const minute = Number(m);
    if (Number.isInteger(minute) && minute > now - KEEP_MINUTES && minute <= now && Number.isInteger(k) && (k as number) > 0) out[minute] = Math.min(k as number, MINUTE_MAX);
  }
  return out;
}

/** Second counts from a save, with anything that can't be right left out. */
export function cleanSeconds(raw: unknown, wall: number): ClickSeconds {
  const now = Math.floor(wall / 1000);
  const out: ClickSeconds = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [s, k] of Object.entries(raw)) {
    const second = Number(s);
    if (Number.isInteger(second) && second > now - KEEP_SECONDS && second <= now && Number.isInteger(k) && (k as number) > 0) out[second] = Math.min(k as number, BURST_MAX);
  }
  return out;
}

/** The clicks per second each look of the counter starts at: yellow, orange, red, flames, big flames, blue fire. */
export const HEAT = [5, 8, 11, 15, 20, 30];
export const heatOf = (speed: number): number => HEAT.filter((from) => speed >= from).length;
export const FULL_RING = 40;
