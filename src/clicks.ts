// How fast the player is clicking, and which clicks count. Nobody keeps up an autoclicker's
// pace, so whoever reaches a speed limit is flagged until they stop for a second, whatever else
// they do. A perfectly even rhythm earns nothing either, unless the mouse moves between the clicks:
// jitter clicking can be very even, but it shakes the mouse. Drag clicking (40 a second in short, uneven bursts) is fine. Times are the events' own, in ms.

export const BURST_MAX = 60; // counted clicks in any one second
export const LONG_MS = 10_000;
export const LONG_MAX = 300; // counted clicks in any ten seconds
export const EVEN_CLICKS = 40; // this many in a row…
export const EVEN = 0.05; // …with gaps that vary less than this (standard deviation / average)
export const UNEVEN_CLICKS = 10; // it's over once the last ten…
export const UNEVEN = 0.1; // …vary more than this,
export const PAUSE_MS = 1000; // or after a pause
export const MOVING = 0.3; // the mouse counts as moving when this share of the clicks is somewhere new

export type Refusal = 'fast' | 'even';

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
  let rhythm: Click[] = []; // the last clicks, counted or not
  let even = false; // caught by the rhythm
  let fast = false; // caught by a speed limit
  let refusal: { why: Refusal; at: number } | null = null;

  const speed = (now: number): number => counted.filter((t) => t > now - 1000).length;

  /** A click, and whether the mouse moved since the one before: null if it counts, otherwise why it doesn't. */
  function add(time: number, moved = false): Refusal | null {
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
    if (counted.length >= LONG_MAX || speed(time) >= BURST_MAX) fast = true;
    const why = fast ? 'fast' : even ? 'even' : null;
    if (why) refusal = { why, at: time };
    else counted.push(time);
    return why;
  }

  return {
    add,
    /** Counted clicks in the last second. */
    speed,
    /** The speed that may become a record: none while the rhythm is too even, however few clicks there are yet. */
    record: (now: number): number => (fast || even || (rhythm.length > 4 && robotic(rhythm, EVEN)) ? 0 : speed(now)),
    /** Why clicks in the last second didn't count, or null. */
    refused: (now: number): Refusal | null => (refusal && now - refusal.at < 1000 ? refusal.why : null),
  };
}

/** The clicks per second each look of the counter starts at: yellow, orange, red, flames, big flames, blue fire. */
export const HEAT = [5, 8, 11, 15, 20, 30];
export const heatOf = (speed: number): number => HEAT.filter((from) => speed >= from).length;
export const FULL_RING = 40;
