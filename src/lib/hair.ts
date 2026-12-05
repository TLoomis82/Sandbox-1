/**
 * Remya's curls, drawn on a canvas. Each strand is rooted off the edge of the
 * stage and ends in a springy tip. Tips drift on their own, slide along as the
 * page scrolls, and the nearest ones reach for the pointer, the way her curl
 * reaches for the pacifier in the book.
 *
 * Motion is spring-based: every frame a tip glides toward its target, so it
 * overshoots and settles (boing) and never snaps.
 */
export type StrandDef = {
  /** Root, as a fraction of the stage (can sit outside 0..1 to hide the root). */
  ax: number;
  ay: number;
  /** Where the tip rests, as a fraction of the stage. */
  rx: number;
  ry: number;
  /** Stroke width in px at the root. */
  width: number;
  /** 0 = far back (pale, slow), 1 = up front (bright, lively). */
  depth: number;
  /** How far the tip slides as the page scrolls, as a fraction of the stage. */
  sx?: number;
  sy?: number;
};

type Strand = StrandDef & { x: number; y: number; vx: number; vy: number; phase: number; grab: number };

export type HairOptions = {
  strands: StrandDef[];
  /** Scroll position in px of the page behind the hair. Curls slide and drag as it changes. */
  scroll?: () => number;
  /** How far past its resting length a curl can stretch toward the pointer. */
  reach?: number;
  /** How many strands may chase the pointer at once. */
  grabbers?: number;
};

export type Hair = {
  /** Pointer position in stage pixels, or null when it leaves. */
  pointer: (x: number | null, y?: number) => void;
  /** Blow every curl outward (a sneeze, a tap). */
  kick: (strength?: number) => void;
  stop: () => void;
};

const PAPER = "#fff8e8";
const FILL = "#edb048";
const DARK = "#b06a16";
const SHINE = "#fff0bf";
/** Fine strands, from shadow to highlight, cycled across each lock. */
const STRAND_TONES = ["#b8731b", "#f9d37c", "#d18f2b", "#ffe6a2", "#c98426", "#f3c261"];

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};

export function startHair(canvas: HTMLCanvasElement, opts: HairOptions): Hair {
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let visible = true;
  let px: number | null = null;
  let py = 0;
  let lastScroll = opts.scroll ? opts.scroll() : 0;

  const strands: Strand[] = opts.strands.map((s, i) => ({
    ...s,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    phase: i * 1.7,
    grab: 0,
  }));

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, r.width < 700 ? 1.5 : 2);
    const first = w === 0;
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (first) for (const s of strands) Object.assign(s, { x: s.rx * w, y: s.ry * h });
    if (still) draw(0);
  };

  /**
   * One lock of hair: a tapered ribbon from root to tip that winds into a
   * ringlet, filled with a dozen or so fine strands in darker and lighter
   * golds so it reads as hair, not as a single thick line.
   */
  const drawStrand = (s: Strand, t: number) => {
    if (!ctx) return;
    const ax = s.ax * w;
    const ay = s.ay * h;
    const dx = s.x - ax;
    const dy = s.y - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const scale = Math.min(1, w / 900) * 0.4 + 0.6;
    const width = s.width * (s.depth < 0.2 ? 1.7 : 2.3) * scale;
    const waves = Math.max(2, Math.round(len / (width * 3.4)));
    const amp = width * 0.8;

    // Centerline: x, y and how wide the lock is there.
    const pts: [number, number, number][] = [];
    const N = 44;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const wob = Math.sin(u * Math.PI * waves + s.phase + t * 0.9) * amp * Math.sin(u * Math.PI) * (0.5 + u * 0.5);
      pts.push([ax + dx * u + nx * wob, ay + dy * u + ny * wob, width * (1 - u * 0.5)]);
    }
    // The ringlet at the end: a spiral that winds in and thins to a point.
    const dir = Math.atan2(dy, dx);
    const turn = s.phase % 2 > 1 ? 1 : -1;
    const r0 = width * 1.25;
    const cx = s.x + Math.cos(dir + (turn * Math.PI) / 2) * r0;
    const cy = s.y + Math.sin(dir + (turn * Math.PI) / 2) * r0;
    const S = 34;
    for (let i = 1; i <= S; i++) {
      const u = i / S;
      const a = dir - (turn * Math.PI) / 2 + turn * u * Math.PI * 2.9;
      const r = r0 * (1 - u * 0.72);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, width * 0.5 * (1 - u) ** 0.8 + 0.6]);
    }

    // A normal at every point, so strands can run alongside the centerline.
    const M = pts.length;
    const norm: [number, number][] = pts.map((_, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(M - 1, i + 1)];
      const tx = b[0] - a[0];
      const ty = b[1] - a[1];
      const l = Math.hypot(tx, ty) || 1;
      return [-ty / l, tx / l];
    });
    const side = (i: number, f: number): [number, number] => [pts[i][0] + norm[i][0] * pts[i][2] * f, pts[i][1] + norm[i][1] * pts[i][2] * f];

    const fade = (c: string) => mix(PAPER, c, 0.35 + s.depth * 0.65);
    ctx.globalAlpha = 0.55 + s.depth * 0.45;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // The body of the lock.
    ctx.beginPath();
    for (let i = 0; i < M; i++) ctx.lineTo(...side(i, 0.5));
    for (let i = M - 1; i >= 0; i--) ctx.lineTo(...side(i, -0.5));
    ctx.closePath();
    ctx.fillStyle = fade(FILL);
    ctx.fill();
    ctx.strokeStyle = fade(DARK);
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();

    // The strands. Each keeps its own lane across the lock and wanders a little.
    const count = Math.max(7, Math.min(16, Math.round(width / 2.6)));
    for (let j = 0; j < count; j++) {
      const lane = (j / (count - 1) - 0.5) * 0.86;
      const seed = s.phase * 3.1 + j * 2.37;
      const tone = STRAND_TONES[(j * 5 + Math.floor(s.phase)) % STRAND_TONES.length];
      ctx.beginPath();
      for (let i = 0; i < M; i++) {
        const u = i / (M - 1);
        const wander = Math.sin(u * 11 + seed) * 0.05 + Math.sin(u * 4.3 + seed * 1.7) * 0.04;
        ctx.lineTo(...side(i, lane + wander));
      }
      ctx.strokeStyle = fade(tone);
      ctx.lineWidth = (0.9 + ((j * 7) % 3) * 0.45) * scale;
      ctx.stroke();
    }
    // A soft shine down one side, and two flyaway hairs that leave the lock.
    ctx.beginPath();
    for (let i = 2; i < M - 6; i++) ctx.lineTo(...side(i, -0.2 * turn));
    ctx.strokeStyle = fade(SHINE);
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = Math.max(1.5, width * 0.1);
    ctx.stroke();
    ctx.lineWidth = 0.9 * scale;
    ctx.strokeStyle = fade(DARK);
    for (const f of [0.66, -0.7]) {
      ctx.beginPath();
      for (let i = 4; i < N; i++) {
        const u = i / N;
        ctx.lineTo(...side(i, f + Math.sin(u * 7 + s.phase + f * 9) * 0.16));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const draw = (t: number) => {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const s of [...strands].sort((a, b) => a.depth - b.depth)) drawStrand(s, t);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || w === 0) return;
    const dt = Math.min(0.033, (now - (last || now)) / 1000) || 0.016;
    last = now;
    const t = now / 1000;
    const scroll = opts.scroll ? opts.scroll() : 0;
    const drag = Math.max(-80, Math.min(80, scroll - lastScroll));
    lastScroll = scroll;
    const p = scroll / (h || 1);

    // The few front curls nearest the pointer go after it.
    const chasing = new Set<Strand>();
    if (px !== null) {
      const cx = px;
      strands
        .filter((s) => s.depth > 0.4)
        .map((s) => ({ s, d: Math.hypot(s.ax * w - cx, s.ay * h - py) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, opts.grabbers ?? 2)
        .forEach(({ s }) => chasing.add(s));
    }

    // On a phone the curls stay nearer the edges so they don't run through the words.
    const tuck = w < 700 ? 0.55 : 1;
    for (const s of strands) {
      const sway = (10 + s.depth * 16) * tuck;
      const rx = s.ax + (s.rx - s.ax) * tuck;
      const ry = s.ay + (s.ry - s.ay) * tuck;
      let tx = (rx + (s.sx ?? 0) * tuck * Math.sin(p * 1.9 + s.phase)) * w + Math.sin(t * 0.7 + s.phase) * sway;
      let ty = (ry + (s.sy ?? 0) * Math.cos(p * 1.5 + s.phase * 0.7)) * h + Math.cos(t * 0.55 + s.phase * 1.3) * sway;
      // Scrolling tugs the curls the other way, front ones hardest.
      s.vy -= drag * 7 * (0.3 + s.depth);
      s.grab += ((chasing.has(s) ? 1 : 0) - s.grab) * Math.min(1, dt * 5);
      if (px !== null && s.grab > 0.01) {
        // Reach, but only as far as this curl is long.
        const ax = s.ax * w;
        const ay = s.ay * h;
        const max = Math.hypot(s.rx * w - ax, s.ry * h - ay) * (opts.reach ?? 1.7);
        let gx = px - ax;
        let gy = py - ay;
        const g = Math.hypot(gx, gy) || 1;
        if (g > max) {
          gx *= max / g;
          gy *= max / g;
        }
        tx += (ax + gx - tx) * s.grab;
        ty += (ay + gy - ty) * s.grab;
      }
      const k = 26 + s.depth * 30;
      const damp = 5.2;
      s.vx += ((tx - s.x) * k - s.vx * damp) * dt;
      s.vy += ((ty - s.y) * k - s.vy * damp) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    draw(t);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = 0;
  });
  io.observe(canvas);
  resize();
  if (!still) raf = requestAnimationFrame(frame);

  return {
    pointer: (x, y = 0) => {
      px = x;
      py = y;
    },
    kick: (strength = 1) => {
      for (const s of strands) {
        const dx = s.x - w / 2;
        const dy = s.y - h / 2;
        const d = Math.hypot(dx, dy) || 1;
        s.vx += (dx / d) * 900 * strength * (0.5 + s.depth);
        s.vy += (dy / d) * 900 * strength * (0.5 + s.depth) - 200 * strength;
      }
    },
    stop: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    },
  };
}
