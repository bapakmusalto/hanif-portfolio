"use client";

// Pixel aquarium footer inspired by MetalForge's "Minnow" — https://metalforge.xyz/minnow
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

type Fish = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  belly: string;
  size: 1 | 2;
  phase: number;
};

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

type Bubble = {
  x: number;
  y: number;
  vy: number;
  wobble: number;
};

type Kelp = {
  x: number;
  height: number;
  phase: number;
  leafDir: 1 | -1;
  accent: boolean;
  grassOnly: boolean;
};

type Coral = {
  x: number;
  kind: "staghorn" | "dome" | "anemone";
  primary: string;
  highlight: string;
  phase: number;
  scale: 1 | 2;
};

type Rock = {
  x: number;
  width: number;
  height: number;
  hasStarfish: boolean;
};

type Crab = {
  x: number;
  dir: 1 | -1;
  minX: number;
  maxX: number;
  pause: number;
};

const FISH_PALETTE: Array<[string, string]> = [
  ["#ff5a26", "#ffb37a"], // orange
  ["#ffd23f", "#ffe999"], // gold
  ["#7ec8f2", "#c8ecff"], // sky
  ["#d7ff69", "#eeffbd"], // lime
  ["#f4f0e8", "#c9c3b8"], // cream
];

const CORAL_PALETTE: Array<[string, string]> = [
  ["#e84a27", "#ff8c66"], // reef orange
  ["#d94e7a", "#ff8fb3"], // rose coral
  ["#5c5bd6", "#9a99f5"], // violet coral
  ["#d99b26", "#ffd866"], // amber coral
  ["#299488", "#6ee3cf"], // seafoam anemone
];

const SWIM_SPEED = 1.65;

export function MinnowFooter() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dropFlakeRef = useRef<((clientX: number, clientY: number) => void) | null>(null);
  const [fedCount, setFedCount] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cell = 8;
    let cols = 120;
    let rows = 44;

    let fishes: Fish[] = [];
    let flakes: Flake[] = [];
    let bubbles: Bubble[] = [];
    let kelps: Kelp[] = [];
    let corals: Coral[] = [];
    let rocks: Rock[] = [];
    let sandHeight: number[] = [];
    let pebbles: Array<{ x: number; y: number; color: string }> = [];
    let crab: Crab = { x: 14, dir: 1, minX: 6, maxX: 28, pause: 0 };

    const seedReef = () => {
      // Gentle undulating seabed height (2 to 4 cells tall)
      sandHeight = Array.from({ length: cols + 2 }, (_, x) => {
        const wave =
          Math.sin(x * 0.09) * 0.85 +
          Math.cos(x * 0.21 + 1.4) * 0.55;
        return Math.max(2, Math.min(4, Math.round(2.5 + wave)));
      });

      // Scattered pebbles & shells along the seabed
      pebbles = [];
      for (let x = 1; x < cols - 1; x += 3) {
        if ((x * 17) % 5 < 2) {
          pebbles.push({
            x: x + ((x * 7) % 2),
            y: 1 + ((x * 13) % 2),
            color: (x * 11) % 3 === 0 ? "#316a82" : "#1f4e63",
          });
        }
      }

      // Rocks across the bottom
      const rockCount = Math.max(3, Math.floor(cols / 28));
      rocks = Array.from({ length: rockCount }, (_, i) => ({
        x: Math.floor(((i + 0.25 + ((i * 37) % 10) * 0.04) / rockCount) * cols),
        width: 4 + (i % 3) * 2,
        height: 2 + (i % 2),
        hasStarfish: i === 1 || (rockCount > 4 && i === rockCount - 2),
      }));

      // Lush seaweed & kelp groves (tall stalks + short seagrass)
      const kelpCount = Math.max(10, Math.floor(cols / 9));
      kelps = Array.from({ length: kelpCount }, (_, i) => {
        const grassOnly = i % 3 === 1;
        return {
          x: Math.floor(((i + 0.2 + ((i * 29) % 10) * 0.06) / kelpCount) * cols),
          height: grassOnly ? 3 + (i % 3) : 6 + (i % 6),
          phase: (i * 1.17) % (Math.PI * 2),
          leafDir: i % 2 === 0 ? 1 : -1,
          accent: i % 4 === 0,
          grassOnly,
        };
      });

      // Coral clusters (staghorn, dome, anemone)
      const coralCount = Math.max(5, Math.floor(cols / 16));
      const kinds: Coral["kind"][] = ["staghorn", "anemone", "dome"];
      corals = Array.from({ length: coralCount }, (_, i) => {
        const [primary, highlight] = CORAL_PALETTE[i % CORAL_PALETTE.length];
        return {
          x: Math.floor(((i + 0.45 + ((i * 19) % 7) * 0.04) / coralCount) * cols),
          kind: kinds[i % kinds.length],
          primary,
          highlight,
          phase: (i * 1.7) % (Math.PI * 2),
          scale: i % 2 === 0 ? 2 : 1,
        };
      });

      // Little pixel crab patrolling a section of the seabed
      const minX = Math.floor(cols * 0.14);
      const maxX = Math.floor(cols * 0.42);
      crab = {
        x: Math.floor((minX + maxX) / 2),
        dir: 1,
        minX,
        maxX,
        pause: 0,
      };
    };

    const seedWorld = () => {
      const count = cols < 70 ? 12 : 18;
      fishes = Array.from({ length: count }, (_, i) => {
        const [color, belly] = FISH_PALETTE[i % FISH_PALETTE.length];
        const dir = i % 2 === 0 ? 1 : -1;
        return {
          x: 6 + Math.random() * Math.max(10, cols - 12),
          y: 4 + Math.random() * Math.max(8, rows - 12),
          vx: dir * (0.12 + Math.random() * 0.14) * SWIM_SPEED,
          vy: (Math.random() - 0.5) * 0.06 * SWIM_SPEED,
          color,
          belly,
          size: i % 3 === 0 ? 2 : 1,
          phase: Math.random() * Math.PI * 2,
        };
      });

      seedReef();

      bubbles = Array.from({ length: 12 }, () => ({
        x: Math.random() * cols,
        y: Math.random() * rows,
        vy: 0.035 + Math.random() * 0.055,
        wobble: Math.random() * Math.PI * 2,
      }));
    };

    const pointer = { active: false, x: 0, y: 0 };

    const layout = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      cell = width < 640 ? 6 : 8;
      cols = Math.max(24, Math.ceil(width / cell));
      rows = Math.max(20, Math.ceil(height / cell));

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (fishes.length === 0) {
        seedWorld();
      } else {
        seedReef();
        for (const f of fishes) {
          f.x = Math.max(3, Math.min(cols - 4, f.x));
          f.y = Math.max(3, Math.min(rows - 6, f.y));
        }
      }
    };

    dropFlakeRef.current = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const gx = (clientX - rect.left) / cell;
      const gy = (clientY - rect.top) / cell;
      const batch = 3;
      for (let i = 0; i < batch; i++) {
        flakes.push({
          x: gx + (Math.random() - 0.5) * 2.4,
          y: Math.max(1, gy + (Math.random() - 0.5) * 1.2),
          vx: (Math.random() - 0.5) * 0.04,
          vy: 0.035 + Math.random() * 0.025,
          life: 1,
        });
      }
      if (flakes.length > 36) flakes = flakes.slice(-36);
      setFedCount((n) => n + batch);
    };

    const px = (gx: number, gy: number, color: string) => {
      const ix = Math.round(gx);
      const iy = Math.round(gy);
      if (ix < -2 || ix > cols + 2 || iy < -2 || iy > rows + 2) return;
      ctx.fillStyle = color;
      ctx.fillRect(ix * cell, iy * cell, cell, cell);
    };

    const floorY = (gx: number) => {
      const idx = Math.max(0, Math.min(sandHeight.length - 1, Math.round(gx)));
      return rows - (sandHeight[idx] ?? 2);
    };

    const step = (dt: number, t: number) => {
      const s = Math.min(dt, 0.05) * 60;

      // Update flakes
      for (let i = flakes.length - 1; i >= 0; i--) {
        const fl = flakes[i];
        fl.x += (fl.vx + Math.sin(t * 3 + i) * 0.015) * s;
        fl.y += fl.vy * s;
        const limitY = floorY(fl.x) - 0.4;
        if (fl.y >= limitY) {
          fl.y = limitY;
          fl.vy = 0;
          fl.life -= 0.008 * s;
        }
        if (fl.life <= 0) flakes.splice(i, 1);
      }

      // Update bubbles (spawn from corals & kelp)
      for (const b of bubbles) {
        b.y -= b.vy * s;
        b.x += Math.sin(t * 2.2 + b.wobble) * 0.02 * s;
        if (b.y < 0) {
          const useCoral = Math.random() > 0.45 && corals.length > 0;
          const src = useCoral
            ? corals[Math.floor(Math.random() * corals.length)].x
            : kelps[Math.floor(Math.random() * kelps.length)]?.x ?? Math.random() * cols;
          b.x = src + (Math.random() - 0.5) * 2;
          b.y = floorY(b.x) - 2;
        }
      }

      // Update little seabed crab
      if (crab.pause > 0) {
        crab.pause -= dt;
      } else {
        crab.x += crab.dir * 0.035 * s;
        if (crab.x >= crab.maxX) {
          crab.x = crab.maxX;
          crab.dir = -1;
          crab.pause = 1.6;
        } else if (crab.x <= crab.minX) {
          crab.x = crab.minX;
          crab.dir = 1;
          crab.pause = 1.4;
        }
      }

      // Update fish school
      const maxSpeed = 0.24 * SWIM_SPEED;
      const minSpeed = 0.08 * SWIM_SPEED;

      for (let i = 0; i < fishes.length; i++) {
        const f = fishes[i];
        let sepX = 0, sepY = 0;
        let aliX = 0, aliY = 0;
        let cohX = 0, cohY = 0;
        let neighbors = 0;

        for (let j = 0; j < fishes.length; j++) {
          if (i === j) continue;
          const o = fishes[j];
          const dx = o.x - f.x;
          const dy = o.y - f.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 144 && d2 > 0.001) {
            neighbors++;
            aliX += o.vx;
            aliY += o.vy;
            cohX += o.x;
            cohY += o.y;
            if (d2 < 24) {
              const inv = 1 / Math.sqrt(d2);
              sepX -= dx * inv;
              sepY -= dy * inv;
            }
          }
        }

        if (neighbors > 0) {
          aliX /= neighbors;
          aliY /= neighbors;
          cohX = cohX / neighbors - f.x;
          cohY = cohY / neighbors - f.y;
          f.vx += (sepX * 0.014 + (aliX - f.vx) * 0.03 + cohX * 0.0012) * s;
          f.vy += (sepY * 0.014 + (aliY - f.vy) * 0.03 + cohY * 0.0012) * s;
        }

        if (flakes.length > 0) {
          let bestIdx = -1;
          let bestDist = Infinity;
          for (let k = 0; k < flakes.length; k++) {
            const dx = flakes[k].x - f.x;
            const dy = flakes[k].y - f.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < bestDist) {
              bestDist = d2;
              bestIdx = k;
            }
          }
          if (bestIdx !== -1 && bestDist < 1800) {
            const target = flakes[bestIdx];
            const dist = Math.sqrt(bestDist) || 1;
            f.vx += ((target.x - f.x) / dist) * 0.038 * SWIM_SPEED * s;
            f.vy += ((target.y - f.y) / dist) * 0.038 * SWIM_SPEED * s;
            if (dist < 1.8) {
              flakes.splice(bestIdx, 1);
              bubbles.push({
                x: f.x,
                y: f.y - 1,
                vy: 0.08,
                wobble: Math.random() * 6,
              });
              if (bubbles.length > 22) bubbles.shift();
            }
          }
        } else if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 80 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            f.vx += (dx / d) * 0.025 * s;
            f.vy += (dy / d) * 0.025 * s;
          }
        }

        f.vy += Math.sin(t * 2.1 + f.phase) * 0.002 * s;

        // Keep fish comfortably above the coral reef
        const marginX = 5;
        const marginTop = 3;
        const marginBottom = 7.5;
        if (f.x < marginX) f.vx += 0.022 * s;
        if (f.x > cols - marginX) f.vx -= 0.022 * s;
        if (f.y < marginTop) f.vy += 0.02 * s;
        if (f.y > rows - marginBottom) f.vy -= 0.026 * s;

        const spd = Math.hypot(f.vx, f.vy) || 0.001;
        if (spd > maxSpeed) {
          f.vx = (f.vx / spd) * maxSpeed;
          f.vy = (f.vy / spd) * maxSpeed;
        } else if (spd < minSpeed) {
          f.vx = (f.vx / spd) * minSpeed;
          f.vy = (f.vy / spd) * minSpeed;
        }

        f.x += f.vx * s;
        f.y += f.vy * s;
      }
    };

    const drawCoral = (c: Coral, t: number) => {
      const base = floorY(c.x);
      if (c.kind === "staghorn") {
        // Branching pixel staghorn coral
        px(c.x, base - 1, c.primary);
        px(c.x, base - 2, c.primary);
        px(c.x - 1, base - 2, c.primary);
        px(c.x + 1, base - 2, c.primary);
        px(c.x - 1, base - 3, c.primary);
        px(c.x + 1, base - 3, c.primary);
        px(c.x - 2, base - 4, c.highlight);
        px(c.x, base - 3, c.highlight);
        px(c.x + 2, base - 4, c.highlight);
        if (c.scale === 2) {
          px(c.x - 2, base - 3, c.primary);
          px(c.x + 2, base - 3, c.primary);
          px(c.x - 1, base - 5, c.highlight);
          px(c.x + 1, base - 5, c.highlight);
          px(c.x, base - 4, c.primary);
        }
      } else if (c.kind === "dome") {
        // Rounded brain/dome coral with ridge highlights
        const r = c.scale === 2 ? 2 : 1;
        for (let dx = -r; dx <= r; dx++) {
          px(c.x + dx, base - 1, c.primary);
        }
        for (let dx = -r + 1; dx <= r - 1; dx++) {
          px(c.x + dx, base - 2, dx === 0 ? c.highlight : c.primary);
        }
        if (c.scale === 2) {
          px(c.x - 1, base - 1, c.highlight);
          px(c.x + 1, base - 2, c.highlight);
          px(c.x, base - 3, c.highlight);
        }
      } else {
        // Swaying tube/anemone coral
        const sway = Math.round(Math.sin(t * 2.4 + c.phase) * 0.7);
        const stalks = c.scale === 2 ? [-2, -1, 0, 1, 2] : [-1, 0, 1];
        for (const dx of stalks) {
          const h = dx === 0 ? 3 : Math.abs(dx) === 1 ? 2 : 2;
          for (let seg = 1; seg <= h; seg++) {
            const sx = seg === h ? sway : 0;
            px(c.x + dx + sx, base - seg, seg === h ? c.highlight : c.primary);
          }
        }
      }
    };

    const draw = (t: number) => {
      // Stepped deep water bands (echoing the stepped sky hero)
      const band1 = Math.floor(rows * 0.32) * cell;
      const band2 = Math.floor(rows * 0.65) * cell;
      ctx.fillStyle = "#0e2a3d";
      ctx.fillRect(0, 0, width, band1);
      ctx.fillStyle = "#0b2233";
      ctx.fillRect(0, band1, width, band2 - band1);
      ctx.fillStyle = "#091b29";
      ctx.fillRect(0, band2, width, height - band2);

      // Subtle shimmering pixel light shafts from the surface
      const rayCount = cols < 70 ? 3 : 5;
      for (let r = 0; r < rayCount; r++) {
        const baseCol = Math.floor(((r + 0.5) / rayCount) * cols + Math.sin(t * 0.5 + r * 2) * 3);
        const rayHeight = Math.floor(rows * 0.58);
        const shimmer = 0.03 + 0.015 * Math.sin(t * 1.2 + r * 1.7);
        ctx.fillStyle = `rgba(163, 221, 248, ${shimmer.toFixed(3)})`;
        for (let y = 0; y < rayHeight; y++) {
          const shift = Math.floor(y * 0.35);
          const span = Math.max(1, 3 - Math.floor((y / rayHeight) * 2));
          ctx.fillRect((baseCol + shift) * cell, y * cell, span * cell, cell);
        }
      }

      // Back layer: tall swaying seaweed & kelp groves
      for (const k of kelps) {
        const base = floorY(k.x);
        for (let seg = 0; seg < k.height; seg++) {
          const sway = Math.round(
            Math.sin(t * 1.7 + k.phase + seg * 0.48) * (seg > 1 ? 0.9 : 0.3),
          );
          const kx = k.x + sway;
          const ky = base - 1 - seg;
          const col =
            seg === k.height - 1 && k.accent
              ? "#98d97c"
              : k.grassOnly
                ? seg % 2 === 0
                  ? "#1d6355"
                  : "#2d8a73"
                : seg % 2 === 0
                  ? "#1a574d"
                  : "#287c69";
          px(kx, ky, col);

          // Alternating kelp frond leaves on tall stalks
          if (!k.grassOnly && seg > 1 && seg < k.height - 1 && seg % 2 === 0) {
            const side = (seg / 2) % 2 === 0 ? k.leafDir : -k.leafDir;
            px(kx + side, ky, "#34997e");
          }
        }
      }

      // Rocks + starfish on the seabed
      for (const rock of rocks) {
        const base = floorY(rock.x);
        for (let dy = 0; dy < rock.height; dy++) {
          const inset = dy === rock.height - 1 ? 1 : 0;
          for (let dx = inset; dx < rock.width - inset; dx++) {
            const isTop = dy === rock.height - 1;
            px(rock.x + dx, base - 1 - dy, isTop ? "#234e63" : "#17374a");
          }
        }
        if (rock.hasStarfish) {
          const sx = rock.x + Math.floor(rock.width / 2);
          const sy = base - rock.height;
          px(sx, sy, "#ff7847");
          px(sx - 1, sy, "#e84a27");
          px(sx + 1, sy, "#e84a27");
          px(sx, sy - 1, "#ff9e73");
        }
      }

      // Coral formations
      for (const c of corals) {
        drawCoral(c, t);
      }

      // Undulating pixel seabed + pebbles
      for (let x = 0; x < cols; x++) {
        const top = floorY(x);
        for (let y = top; y < rows; y++) {
          const depth = y - top;
          const col =
            depth === 0 ? "#1a4257" : depth === 1 ? "#133245" : "#0e2636";
          px(x, y, col);
        }
      }
      for (const p of pebbles) {
        px(p.x, floorY(p.x) + p.y - 1, p.color);
      }

      // Little pixel crab scuttling on the sand
      const cx = Math.round(crab.x);
      const cy = floorY(cx) - 1;
      const stepFrame = crab.pause > 0 ? 0 : Math.floor(t * 7) % 2;
      px(cx, cy, "#ff5a26");
      px(cx + 1, cy, "#ff5a26");
      px(cx - 1, cy - (stepFrame ? 1 : 0), "#ff8c66");
      px(cx + 2, cy - (stepFrame ? 0 : 1), "#ff8c66");

      // Rising bubbles
      for (const b of bubbles) {
        px(b.x, b.y, "rgba(244, 240, 232, 0.24)");
      }

      // Food flakes
      for (const fl of flakes) {
        px(fl.x, fl.y, `rgba(255, 210, 63, ${Math.min(1, fl.life).toFixed(2)})`);
      }

      // Pixel minnows
      for (const f of fishes) {
        const dir = f.vx >= 0 ? 1 : -1;
        const x = Math.round(f.x);
        const y = Math.round(f.y);
        const wag = Math.sin(t * 11 * SWIM_SPEED + f.phase) > 0 ? 0 : 1;

        if (f.size === 1) {
          px(x - dir * 2, y + (wag ? 0 : -1), f.belly);
          px(x - dir, y, f.color);
          px(x, y, f.color);
          px(x + dir, y, f.belly);
          ctx.fillStyle = "#091b29";
          ctx.fillRect(
            (x + dir) * cell + (dir > 0 ? Math.floor(cell * 0.5) : Math.floor(cell * 0.2)),
            y * cell + Math.floor(cell * 0.25),
            Math.max(2, Math.floor(cell * 0.28)),
            Math.max(2, Math.floor(cell * 0.28)),
          );
        } else {
          px(x - dir * 2, y + (wag ? -1 : 1), f.belly);
          px(x - dir, y, f.color);
          px(x, y, f.color);
          px(x, y - 1, f.color);
          px(x + dir, y, f.belly);
          ctx.fillStyle = "#091b29";
          ctx.fillRect(
            (x + dir) * cell + (dir > 0 ? Math.floor(cell * 0.5) : Math.floor(cell * 0.2)),
            y * cell + Math.floor(cell * 0.25),
            Math.max(2, Math.floor(cell * 0.28)),
            Math.max(2, Math.floor(cell * 0.28)),
          );
        }
      }
    };

    layout();

    let raf = 0;
    let visible = true;
    let last = 0;
    let start = 0;

    const tick = (now: number) => {
      if (!visible || reducedMotion.matches) {
        raf = 0;
        return;
      }
      if (start === 0) {
        start = now;
        last = now;
      }
      const dt = (now - last) / 1000;
      last = now;
      const t = (now - start) / 1000;
      step(dt, t);
      draw(t);
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion.matches) {
        draw(0);
        return;
      }
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.active = true;
      pointer.x = (ev.clientX - rect.left) / cell;
      pointer.y = (ev.clientY - rect.top) / cell;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const ro = new ResizeObserver(() => {
      layout();
      if (reducedMotion.matches) draw(0);
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.02 },
    );
    io.observe(host);

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    startLoop();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  const handleFeed = (ev: React.MouseEvent<HTMLDivElement>) => {
    const target = ev.target as HTMLElement;
    if (target.closest("a, button")) return;
    dropFlakeRef.current?.(ev.clientX, ev.clientY);
  };

  return (
    <footer className="mt-24">
      {/* Cream → deep water pixel dither edge */}
      <div
        aria-hidden="true"
        className="h-6 bg-cream"
        style={{
          backgroundImage:
            "linear-gradient(45deg, #0e2a3d 25%, transparent 25% 75%, #0e2a3d 75%), linear-gradient(45deg, #0e2a3d 25%, transparent 25% 75%, #0e2a3d 75%)",
          backgroundSize: "12px 12px",
          backgroundPosition: "0 0, 6px 6px",
        }}
      />

      <div
        ref={hostRef}
        onClick={handleFeed}
        className="relative cursor-pointer select-none overflow-hidden border-t-2 border-ink bg-[#0b2233] text-cream"
      >
        {/* Pixel aquarium canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        {/* Subtle legibility wash behind upper text, keeping the bottom reef crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b2233]/60 via-[#0b2233]/30 to-transparent"
        />

        {/* Footer content */}
        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-16">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-md">
              <p className="kicker text-lime">Open to new opportunities</p>
              <p className="display mt-3 text-3xl leading-[1.05] text-cream sm:text-4xl">
                {site.name}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-cream/85">
                Product Manager based in {site.location} — open to full-time
                roles and select client projects. Always happy to talk about
                building products people actually need.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 md:items-end">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                {site.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    className="tap border-2 border-cream/30 bg-[#0b2233]/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-lime hover:bg-lime hover:text-ink"
                  >
                    {social.label}
                  </a>
                ))}
                <Link
                  href="/work"
                  className="tap border-2 border-cream/30 bg-[#0b2233]/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-cream hover:bg-cream hover:text-ink"
                >
                  Work
                </Link>
                <Link
                  href="/about"
                  className="tap border-2 border-cream/30 bg-[#0b2233]/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-cream hover:bg-cream hover:text-ink"
                >
                  About
                </Link>
              </div>

              <span className="inline-flex items-center gap-2 border-2 border-cream/25 bg-[#091b29]/80 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cream/75">
                <span className="size-1.5 bg-lime" />
                {fedCount > 0
                  ? `${fedCount} flakes dropped · click to feed more`
                  : "Click water to feed the fish"}
              </span>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-2 border-t-2 border-cream/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-cream/70">
              © {new Date().getFullYear()} {site.name}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cream/70">
              Pixel scenes inspired by{" "}
              <a
                href="https://metalforge.xyz"
                target="_blank"
                rel="noreferrer noopener"
                className="underline decoration-cream/40 underline-offset-2 hover:text-cream"
              >
                MetalForge
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
