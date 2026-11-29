import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';

/* "#" = lit pixel. Reads: Abdullah / Ahmed / Bhatti */
const GLYPHS = [
  '..#########...#####.........#####............####..####.............#####.....',
  '..#########...#####.........#####............####..####.............#####.....',
  '.###.....###...###...........###..............###...###..............###......',
  '.###.....###...###...........###..............###...###..............###......',
  '.###.....###...#######...#######..####.####...###...###...########...########.',
  '.###.....###...#######...#######..####.####...###...###...########...########.',
  '.###########...###..###.###..###...###..###...###...###........###...###..###.',
  '.###########...###..###.###..###...###..###...###...###........###...###..###.',
  '.###.....###...###..###.###..###...###..###...###...###...########...###..###.',
  '.###.....###...###..###.###..###...###..###...###...###...########...###..###.',
  '.###.....###...###..###.###..###...###..###...###...###...###..###...###..###.',
  '.###.....###...###..###.###..###...###..###...###...###...###..###...###..###.',
  '#####...#####.########...########..#########.#####.#####..########..#####.####',
  '#####...#####.########...########..#########.#####.#####..########..#####.####',
  '..............................................................................',
  '..............................................................................',
  '...........#########...#####....................................#####.........',
  '...........#########...#####....................................#####.........',
  '..........###.....###...###......................................###..........',
  '..........###.....###...###......................................###..........',
  '..........###.....###...########...#############...#######...#######..........',
  '..........###.....###...########...#############...#######...#######..........',
  '..........###########...###..###...###..###..###...###..###.###..###..........',
  '..........###########...###..###...###..###..###...###..###.###..###..........',
  '..........###.....###...###..###...###..###..###...########.###..###..........',
  '..........###.....###...###..###...###..###..###...########.###..###..........',
  '..........###.....###...###..###...###..###..###...###......###..###..........',
  '..........###.....###...###..###...###..###..###...###......###..###..........',
  '.........#####...#####.#####.####.#####.###.#####..#######...########.........',
  '.........#####...#####.#####.####.#####.###.#####..#######...########.........',
  '..............................................................................',
  '..............................................................................',
  '.........###########..#####..................#####.....#####.....###..........',
  '.........###########..#####..................#####.....#####.....###..........',
  '..........###.....###..###....................###.......###...................',
  '..........###.....###..###....................###.......###...................',
  '..........###.....###..########...########..#######...#######...####..........',
  '..........###.....###..########...########..#######...#######...####..........',
  '..........##########...###..###........###....###.......###......###..........',
  '..........##########...###..###........###....###.......###......###..........',
  '..........###.....###..###..###...########....###.......###......###..........',
  '..........###.....###..###..###...########....###.......###......###..........',
  '..........###.....###..###..###...###..###....###.###...###.###..###..........',
  '..........###.....###..###..###...###..###....###.###...###.###..###..........',
  '.........###########..#####.####..########.....#####.....#####..#####.........',
  '.........###########..#####.####..########.....#####.....#####..#####.........',
];

const MR = GLYPHS.length;
const MC = GLYPHS[0].length;
const LIT = '#eaeaea';
const DOT = '#1e1e1e';

// Deterministic PRNG so initial pixel spray looks artistic & organic on every load
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface PixelHeroProps {
  cleanSignal: number;
  onCleaned?: (count: number) => void;
  onDirtyChange?: (hasDoodles: boolean) => void;
}

export const PixelHero: React.FC<PixelHeroProps> = ({
  cleanSignal,
  onCleaned,
  onDirtyChange,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [flippedCount, setFlippedCount] = useState(0);
  const [isCoarse, setIsCoarse] = useState(false);

  const stateRef = useRef<{
    W: number;
    H: number;
    cols: number;
    rows: number;
    cell: number;
    size: number;
    radius: number;
    dotr: number;
    base: Uint8Array;
    flip: Uint8Array;
    baseList: number[];
    queue: number[];
    pendingSpray: number[];
    cleaning: boolean;
    cleanStep: number;
    dirty: boolean;
    visible: boolean;
    raf: number;
    dotsCanvas: HTMLCanvasElement;
    last: { x: number; y: number } | null;
    ox: number;
    oy: number;
    userCleaned: boolean;
  } | null>(null);

  const onCleanedRef = useRef(onCleaned);
  const onDirtyChangeRef = useRef(onDirtyChange);
  onCleanedRef.current = onCleaned;
  onDirtyChangeRef.current = onDirtyChange;

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsCoarse(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  useEffect(() => {
    onDirtyChangeRef.current?.(flippedCount > 0);
  }, [flippedCount]);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dotsCanvas = document.createElement('canvas');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const st = {
      W: 0,
      H: 0,
      cols: 0,
      rows: 0,
      cell: 24,
      size: 20,
      radius: 5,
      dotr: 2,
      base: new Uint8Array(0),
      flip: new Uint8Array(0),
      baseList: [] as number[],
      queue: [] as number[],
      pendingSpray: [] as number[],
      cleaning: false,
      cleanStep: 1,
      dirty: true,
      visible: true,
      raf: 0,
      dotsCanvas,
      last: null as { x: number; y: number } | null,
      ox: 0,
      oy: 0,
      userCleaned: false,
    };
    stateRef.current = st;

    function buildMask() {
      st.base = new Uint8Array(st.cols * st.rows);
      const list: number[] = [];
      const ox = Math.floor((st.cols - MC) / 2);
      const oy = Math.floor((st.rows - MR) / 2);
      st.ox = ox;
      st.oy = oy;
      for (let r = 0; r < MR; r++) {
        for (let c = 0; c < MC; c++) {
          if (GLYPHS[r].charAt(c) !== '#') continue;
          const gx = ox + c;
          const gy = oy + r;
          if (gx >= 0 && gy >= 0 && gx < st.cols && gy < st.rows) {
            const idx = gy * st.cols + gx;
            st.base[idx] = 1;
            list.push(idx);
          }
        }
      }
      st.baseList = list;
    }

    function buildDots() {
      const dpr = window.devicePixelRatio || 1;
      dotsCanvas.width = Math.max(1, Math.floor(st.W * dpr));
      dotsCanvas.height = Math.max(1, Math.floor(st.H * dpr));
      const d = dotsCanvas.getContext('2d');
      if (!d) return;
      d.setTransform(dpr, 0, 0, dpr, 0, 0);
      d.fillStyle = DOT;
      d.beginPath();
      for (let y = 0; y < st.rows; y++) {
        for (let x = 0; x < st.cols; x++) {
          const cx = x * st.cell + st.cell / 2;
          const cy = y * st.cell + st.cell / 2;
          d.moveTo(cx + st.dotr, cy);
          d.arc(cx, cy, st.dotr, 0, Math.PI * 2);
        }
      }
      d.fill();
    }

    // Seed airbrush-halo spray covering all 3 words cleanly, then feathering outward
    function generateInitialSpray() {
      if (st.userCleaned) return;
      const rng = makeRng(698010);
      const sprayed: number[] = [];

      // Tight bounding box covering every letter of Abdullah / Ahmed / Bhatti + inner cushion
      const padX = Math.max(1, Math.min(3, Math.floor(st.ox * 0.3)));
      const padY = Math.max(1, Math.min(2, Math.floor(st.oy * 0.25)));
      const minX = st.ox - padX;
      const maxX = st.ox + MC - 1 + padX;
      const minY = st.oy - padY;
      const maxY = st.oy + MR - 1 + padY;

      // Feather distance outside the core box (leaves clean outer margins)
      const availSide = Math.max(4, Math.min(st.ox - 1, st.cols - (st.ox + MC) - 1));
      const featherX = Math.max(4, Math.min(12, Math.floor(availSide * 0.85)));
      const featherY = Math.max(4, Math.min(9, Math.floor(Math.max(4, st.oy - 1) * 0.85)));

      for (let gy = 0; gy < st.rows; gy++) {
        for (let gx = 0; gx < st.cols; gx++) {
          const dx = gx < minX ? minX - gx : gx > maxX ? gx - maxX : 0;
          const dy = gy < minY ? minY - gy : gy > maxY ? gy - maxY : 0;

          if (dx === 0 && dy === 0) {
            // Solid core covers 100% of all three words
            sprayed.push(gy * st.cols + gx);
            continue;
          }

          // Normalized distance outside the core box with organic edge jitter
          const nd = Math.hypot(dx / featherX, dy / featherY) + (rng() - 0.5) * 0.14;
          if (nd >= 1) continue;

          const prob = Math.pow(1 - Math.max(0, nd), 2.1);
          if (rng() < prob) {
            sprayed.push(gy * st.cols + gx);
          }
        }
      }

      // Shuffle spray order so reveal & clean feel like an organic mist
      for (let i = sprayed.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = sprayed[i];
        sprayed[i] = sprayed[j];
        sprayed[j] = tmp;
      }

      if (reducedMotion) {
        for (const k of sprayed) {
          st.flip[k] = 1;
          st.queue.push(k);
        }
        setFlippedCount(st.queue.length);
      } else {
        st.pendingSpray = sprayed;
      }
    }

    function rr(x: number, y: number, s: number, r: number) {
      if (r < 0.7) {
        ctx!.rect(x, y, s, s);
        return;
      }
      ctx!.moveTo(x + r, y);
      ctx!.arcTo(x + s, y, x + s, y + s, r);
      ctx!.arcTo(x + s, y + s, x, y + s, r);
      ctx!.arcTo(x, y + s, x, y, r);
      ctx!.arcTo(x, y, x + s, y, r);
      ctx!.closePath();
    }

    function draw() {
      ctx!.clearRect(0, 0, st.W, st.H);
      ctx!.drawImage(dotsCanvas, 0, 0, st.W, st.H);
      ctx!.fillStyle = LIT;
      ctx!.beginPath();
      const off = (st.cell - st.size) / 2;

      for (let n = 0; n < st.baseList.length; n++) {
        const k = st.baseList[n];
        if (st.flip[k]) continue;
        const i = k % st.cols;
        const j = (k - i) / st.cols;
        rr(i * st.cell + off, j * st.cell + off, st.size, st.radius);
      }
      for (let q = 0; q < st.queue.length; q++) {
        const k = st.queue[q];
        if (st.base[k]) continue;
        const i = k % st.cols;
        const j = (k - i) / st.cols;
        rr(i * st.cell + off, j * st.cell + off, st.size, st.radius);
      }
      ctx!.fill();
    }

    function frame() {
      st.raf = 0;
      if (!st.visible) return;

      if (st.pendingSpray.length > 0) {
        const batch = Math.max(24, Math.ceil(st.pendingSpray.length / 18));
        for (let b = 0; b < batch && st.pendingSpray.length > 0; b++) {
          const k = st.pendingSpray.shift()!;
          if (!st.flip[k]) {
            st.flip[k] = 1;
            st.queue.push(k);
          }
        }
        setFlippedCount(st.queue.length);
        st.dirty = true;
      } else if (st.cleaning) {
        for (let c = 0; c < st.cleanStep && st.queue.length > 0; c++) {
          const k = st.queue.pop()!;
          st.flip[k] = 0;
        }
        setFlippedCount(st.queue.length);
        st.dirty = true;
        if (st.queue.length === 0) {
          st.cleaning = false;
        }
      }

      if (st.dirty) {
        draw();
        st.dirty = false;
      }

      if (st.cleaning || st.pendingSpray.length > 0) {
        st.raf = requestAnimationFrame(frame);
      }
    }

    function kick() {
      if (!st.raf && st.visible && st.W > 0) {
        st.raf = requestAnimationFrame(frame);
      }
    }

    function resize() {
      if (!hero || !canvas || !ctx) return;
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      if (!W || !H) return;
      st.W = W;
      st.H = H;
      const dpr = window.devicePixelRatio || 1;
      const padCols = W < 640 ? 2 : 8;
      const padRows = W < 640 ? 6 : 10;
      st.cell = Math.max(4, Math.min(22, Math.floor(Math.min(H / (MR + padRows), W / (MC + padCols)))));
      st.size = (st.cell * 20) / 24;
      st.radius = st.cell >= 10 ? (st.cell * 4.5) / 24 : 0.8;
      st.dotr = st.cell >= 10 ? Math.max(1.2, (st.cell * 2.2) / 24) : 0.75;

      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      st.cols = Math.ceil(W / st.cell);
      st.rows = Math.ceil(H / st.cell);
      st.flip = new Uint8Array(st.cols * st.rows);
      st.queue = [];
      st.pendingSpray = [];
      st.cleaning = false;
      buildMask();
      buildDots();
      generateInitialSpray();
      st.dirty = true;
      kick();
    }

    function paint(x: number, y: number) {
      const brush = st.cell < 8 ? 1 : 2;
      const cx = Math.floor(x / st.cell);
      const cy = Math.floor(y / st.cell);
      const s0 = -Math.floor((brush - 1) / 2);
      let changed = false;
      for (let j = s0; j < s0 + brush; j++) {
        for (let i = s0; i < s0 + brush; i++) {
          const gx = cx + i;
          const gy = cy + j;
          if (gx < 0 || gy < 0 || gx >= st.cols || gy >= st.rows) continue;
          const k = gy * st.cols + gx;
          if (st.flip[k]) continue;
          st.flip[k] = 1;
          st.queue.push(k);
          changed = true;
        }
      }
      if (changed) {
        setFlippedCount(st.queue.length);
        st.dirty = true;
        kick();
      }
    }

    function move(x: number, y: number) {
      if (st.cleaning) return;
      if (st.pendingSpray.length > 0) {
        while (st.pendingSpray.length > 0) {
          const k = st.pendingSpray.shift()!;
          if (!st.flip[k]) {
            st.flip[k] = 1;
            st.queue.push(k);
          }
        }
      }
      setHasInteracted(true);
      if (st.last) {
        const dx = x - st.last.x;
        const dy = y - st.last.y;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (st.cell / 3)));
        for (let s = 1; s <= steps; s++) {
          paint(st.last.x + (dx * s) / steps, st.last.y + (dy * s) / steps);
        }
      } else {
        paint(x, y);
      }
      st.last = { x, y };
    }

    const getLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onMove = (e: PointerEvent) => {
      const p = getLocal(e);
      move(p.x, p.y);
    };
    const onDown = (e: PointerEvent) => {
      st.last = null;
      const p = getLocal(e);
      move(p.x, p.y);
    };
    const onResetLast = () => {
      st.last = null;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onResetLast);
    canvas.addEventListener('pointerleave', onResetLast);
    canvas.addEventListener('pointercancel', onResetLast);

    const io = new IntersectionObserver((entries) => {
      st.visible = entries[0].isIntersecting;
      if (st.visible) {
        st.dirty = true;
        kick();
      }
    });
    io.observe(hero);

    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    resize();

    return () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onResetLast);
      canvas.removeEventListener('pointerleave', onResetLast);
      canvas.removeEventListener('pointercancel', onResetLast);
      io.disconnect();
      ro.disconnect();
      if (st.raf) cancelAnimationFrame(st.raf);
    };
  }, []);

  // Trigger reverse-order clean when cleanSignal increments
  useEffect(() => {
    if (cleanSignal === 0) return;
    const st = stateRef.current;
    if (!st) return;

    while (st.pendingSpray.length > 0) {
      const k = st.pendingSpray.shift()!;
      if (!st.flip[k]) {
        st.flip[k] = 1;
        st.queue.push(k);
      }
    }

    const count = st.queue.length;
    if (count === 0) return;

    st.userCleaned = true;
    st.last = null;
    onCleanedRef.current?.(count);

    if (!st.visible) {
      st.flip.fill(0);
      st.queue = [];
      setFlippedCount(0);
      st.dirty = true;
      return;
    }

    st.cleaning = true;
    st.cleanStep = Math.max(1, Math.ceil(count / 60));
    if (!st.raf) {
      st.raf = requestAnimationFrame(function step() {
        st.raf = 0;
        if (!st.cleaning) return;
        for (let c = 0; c < st.cleanStep && st.queue.length > 0; c++) {
          const k = st.queue.pop()!;
          st.flip[k] = 0;
        }
        setFlippedCount(st.queue.length);
        st.dirty = true;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
          ctx.clearRect(0, 0, st.W, st.H);
          ctx.drawImage(st.dotsCanvas, 0, 0, st.W, st.H);
          ctx.fillStyle = LIT;
          ctx.beginPath();
          const off = (st.cell - st.size) / 2;
          for (let n = 0; n < st.baseList.length; n++) {
            const k = st.baseList[n];
            if (st.flip[k]) continue;
            const i = k % st.cols;
            const j = (k - i) / st.cols;
            const x = i * st.cell + off;
            const y = j * st.cell + off;
            if (st.radius < 0.7) ctx.rect(x, y, st.size, st.size);
            else {
              ctx.moveTo(x + st.radius, y);
              ctx.arcTo(x + st.size, y, x + st.size, y + st.size, st.radius);
              ctx.arcTo(x + st.size, y + st.size, x, y + st.size, st.radius);
              ctx.arcTo(x, y + st.size, x, y, st.radius);
              ctx.arcTo(x, y, x + st.size, y, st.radius);
              ctx.closePath();
            }
          }
          for (let q = 0; q < st.queue.length; q++) {
            const k = st.queue[q];
            if (st.base[k]) continue;
            const i = k % st.cols;
            const j = (k - i) / st.cols;
            const x = i * st.cell + off;
            const y = j * st.cell + off;
            if (st.radius < 0.7) ctx.rect(x, y, st.size, st.size);
            else {
              ctx.moveTo(x + st.radius, y);
              ctx.arcTo(x + st.size, y, x + st.size, y + st.size, st.radius);
              ctx.arcTo(x + st.size, y + st.size, x, y + st.size, st.radius);
              ctx.arcTo(x, y + st.size, x, y, st.radius);
              ctx.arcTo(x, y, x + st.size, y, st.radius);
              ctx.closePath();
            }
          }
          ctx.fill();
          st.dirty = false;
        }

        if (st.queue.length === 0) {
          st.cleaning = false;
        } else {
          st.raf = requestAnimationFrame(step);
        }
      });
    }
  }, [cleanSignal]);

  return (
    <header
      ref={heroRef}
      id="home"
      className="relative w-full overflow-hidden border-b border-[#f2f2f2] bg-[#080808]"
      style={{
        height: 'calc(100svh - var(--bar))',
        minHeight: '440px',
      }}
    >
      <h1 className="sr-only">{PORTFOLIO_PROFILE.name}</h1>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Abdullah Ahmed Bhatti, drawn in pixels. Moving the pointer over it flips the pixels."
        className="absolute inset-0 block h-full w-full cursor-crosshair select-none"
        style={{
          touchAction: isCoarse ? 'pan-y' : 'none',
          WebkitUserSelect: 'none',
        }}
      />

      {/* Crisp bottom status strip inside hero */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[#2a2a2a] bg-[#080808]/90 px-4 py-2 text-[12px] sm:px-6">
        <span className="text-[#8a8a8a]">
          {isCoarse
            ? 'tap or drag across pixels to draw'
            : hasInteracted
              ? 'draw across pixels · click clean in top bar to undo'
              : 'sprayed pixels — click clean to restore, or draw over the name'}
        </span>
        <span className="hidden text-[#8a8a8a] sm:inline">{PORTFOLIO_PROFILE.tagline}</span>
      </div>
    </header>
  );
};
