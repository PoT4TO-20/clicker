// The boost's effect at both sides of the potato area: pixel sparks rising along the edges, with a
// burst when it starts. The soft glow behind them is CSS (#boost-fx in index.html).

const COLORS = ['#ffd24a', '#ffb52e', '#ff941f', '#f0701c'];
const PER_SECOND = 120; // both sides together, on an area 800 px high
const BURST = 110;
const MAX = 400;

interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; seed: number; color: string }

/** start() runs it for as long as active() says so; the last sparks then burn out. */
export function createSparks(canvas: HTMLCanvasElement, potato: HTMLElement, active: () => boolean) {
  const ctx = canvas.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let parts: Spark[] = [];
  let running = false;
  let last = 0;
  let due = 0;

  function add(w: number, h: number, burst: boolean): void {
    if (parts.length >= MAX) return;
    const left = Math.random() < 0.5;
    const from = potato.offsetLeft - canvas.parentElement!.offsetLeft; // the potato, measured from the canvas's edge
    const gap = left ? from : w - from - potato.offsetWidth;
    const room = Math.max(24, Math.min(150, gap));
    const depth = Math.random() ** 2 * room * 0.8;
    const inward = burst ? (0.3 + Math.random()) * room * 1.3 : Math.random() * 12;
    parts.push({
      x: left ? depth : w - depth,
      y: h * (burst ? 0.3 + Math.random() * 0.65 : 0.35 + Math.random() * 0.65),
      vx: left ? inward : -inward,
      vy: -(50 + Math.random() * 90) * (burst ? 1.7 : 1),
      age: 0,
      life: 1.2 + Math.random() * 1.6,
      size: 4 + Math.floor(Math.random() * 6),
      seed: Math.random() * 7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  }

  function frame(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const scale = Math.min(2, devicePixelRatio || 1);
    const [cw, ch] = [Math.round(w * scale), Math.round(h * scale)];
    if (canvas.width !== cw || canvas.height !== ch) [canvas.width, canvas.height] = [cw, ch];
    const on = active() && !still.matches;
    if (on) for (due += PER_SECOND * Math.min(1.2, h / 800) * dt; due >= 1; due -= 1) add(w, h, false);

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => {
      p.age += dt;
      if (p.age >= p.life) return false;
      p.vx *= 1 - 2 * dt;
      p.x += (p.vx + Math.sin(p.age * 3 + p.seed) * 14) * dt;
      p.y += p.vy * dt;
      const k = p.age / p.life;
      const size = Math.max(2, Math.round(p.size * (1 - k * 0.6)));
      ctx.globalAlpha = Math.min(1, p.age * 8) * (1 - k * k);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
      return true;
    });
    running = on || parts.length > 0;
    if (running) requestAnimationFrame(frame);
  }

  return function start(): void {
    if (still.matches) return;
    for (let i = 0; i < BURST; i++) add(canvas.clientWidth, canvas.clientHeight, true);
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };
}
