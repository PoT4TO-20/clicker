// The fire around the click counter: the same simulation as Tetris's combo fire (demo-site
// public/games/tetris/skins.js). Small glowing puffs rise and cool as they age, drawn with
// 'lighter' so the flame burns white-hot where they pile up.

type Rgb = [number, number, number];
const RAMPS: Record<'warm' | 'blue', Rgb[]> = {
  warm: [[255, 252, 225], [255, 214, 92], [255, 140, 34], [222, 58, 14], [110, 22, 8]],
  blue: [[245, 255, 255], [150, 236, 255], [64, 150, 255], [92, 64, 236], [36, 18, 96]],
};
const STEPS = 16;
const sprites = new Map<string, HTMLCanvasElement>();

/** A soft round glow, drawn once and stamped many times. */
function puff(ramp: 'warm' | 'blue', step: number): HTMLCanvasElement {
  const key = ramp + step;
  let c = sprites.get(key);
  if (!c) {
    const stops = RAMPS[ramp];
    const k = (step / (STEPS - 1)) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(k));
    const rgb = stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * (k - i))).join(', ');
    c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d')!;
    const glow = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, `rgba(${rgb}, 1)`);
    glow.addColorStop(0.35, `rgba(${rgb}, 0.55)`);
    glow.addColorStop(1, `rgba(${rgb}, 0)`);
    x.fillStyle = glow;
    x.fillRect(0, 0, 32, 32);
    sprites.set(key, c);
  }
  return c;
}

interface Puff { x: number; y: number; vx: number; vy: number; life: number; size: number; seed: number; age: number; ramp: 'warm' | 'blue' }

/** Fire on the lower half of a ring (centre x, y, radius r). frame() draws it; false once it's out. */
export function createFire(canvas: HTMLCanvasElement, x: number, y: number, r: number) {
  const ctx = canvas.getContext('2d')!;
  let parts: Puff[] = [];
  let shown = 0;
  let due = 0;
  let t = 0;
  let last = 0;

  return function frame(now: number, level: number, blue: boolean): boolean {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    t += dt;
    shown += (level - shown) * Math.min(1, dt * (level > shown ? 5 : 3));
    due += shown * 260 * (0.75 + 0.18 * Math.sin(t * 11) + 0.1 * Math.sin(t * 27.3 + 1)) * dt;
    for (; due >= 1; due -= 1) {
      if (parts.length >= 260) continue;
      const a = Math.random() * Math.PI; // 0 right, through the bottom, to the left
      parts.push({
        x: x + Math.cos(a) * r,
        y: y + Math.sin(a) * r * 0.9,
        vx: (Math.random() - 0.5) * 16,
        vy: -70 * (0.6 + Math.random() * 0.6) * (0.6 + shown * 0.6),
        life: 0.4 + Math.random() * 0.4 * (0.6 + shown * 0.7),
        size: 30 * (0.55 + Math.random() * 0.7) * (0.6 + shown * 0.5),
        seed: Math.random() * 100,
        age: 0,
        ramp: blue ? 'blue' : 'warm',
      });
    }
    const wind = Math.sin(t * 1.3) * 10 + Math.sin(t * 3.7) * 5;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => {
      p.age += dt;
      if (p.age >= p.life) return false;
      p.vy -= 60 * dt;
      p.vx = (p.vx + (Math.sin(p.y * 0.06 + t * 7 + p.seed) * 80 + wind) * dt) * (1 - 2.5 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const k = p.age / p.life;
      const s = p.size * (1 - k * 0.55) * Math.min(1, k * 8 + 0.3);
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.drawImage(puff(p.ramp, Math.min(STEPS - 1, Math.floor(k * STEPS))), p.x - s / 2, p.y - s / 2, s, s);
      return true;
    });
    if (parts.length || level > 0) return true;
    shown = due = last = 0;
    return false;
  };
}
