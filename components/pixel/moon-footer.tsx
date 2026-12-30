"use client";

// Seamless pixel moon surface footer for dark space pages (/work)
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

type Star = {
  x: number;
  y: number;
  color: string;
  phase: number;
  twinkle: boolean;
};

type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
};

type Crater = {
  x: number;
  yOffset: number;
  radius: number;
};

type Dust = {
  x: number;
  y: number;
  life: number;
};

export function MoonFooter() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const launchMeteorRef = useRef<((clientX: number, clientY: number) => void) | null>(null);
  const [meteorCount, setMeteorCount] = useState(0);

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
    let rows = 42;

    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let dust: Dust[] = [];
    let surfaceHeight: number[] = [];
    let craters: Crater[] = [];
    let rover = { x: 20, dir: 1 as 1 | -1, minX: 8, maxX: 38, pause: 0 };
    let flagX = 76;
    let landerX = 16;
    let nextAutoMeteor = 3.5;

    const seedMoon = () => {
      // Gentle rolling lunar horizon (4 to 7 cells tall at bottom)
      surfaceHeight = Array.from({ length: cols + 2 }, (_, x) => {
        const ridge =
          Math.sin(x * 0.055 + 0.8) * 1.4 +
          Math.cos(x * 0.14) * 0.7;
        return Math.max(4, Math.min(7, Math.round(5.2 + ridge)));
      });

      // Pixel craters embedded in the lunar surface
      const craterCount = Math.max(4, Math.floor(cols / 18));
      craters = Array.from({ length: craterCount }, (_, i) => ({
        x: Math.floor(((i + 0.35 + ((i * 23) % 7) * 0.04) / craterCount) * cols),
        yOffset: 1 + (i % 2),
        radius: i % 2 === 0 ? 2 : 1,
      }));

      // Starfield in the space region above the lunar surface
      const starColors = ["#f4f0e8", "#f4f0e8", "#d7ff69", "#8ed1f5", "#ffb37a"];
      const starCount = Math.max(24, Math.floor(cols * 0.45));
      stars = Array.from({ length: starCount }, (_, i) => {
        const sx = Math.floor(((i * 37 + 11) % cols));
        const maxY = Math.max(4, rows - 10);
        const sy = Math.floor(((i * 19 + 5) % maxY));
        return {
          x: sx,
          y: sy,
          color: starColors[i % starColors.length],
          phase: (i * 1.37) % (Math.PI * 2),
          twinkle: i % 3 === 0,
        };
      });

      landerX = Math.max(6, Math.floor(cols * 0.12));
      flagX = Math.min(cols - 8, Math.floor(cols * 0.74));
      rover = {
        x: Math.floor(cols * 0.36),
        dir: 1,
        minX: Math.floor(cols * 0.24),
        maxX: Math.floor(cols * 0.56),
        pause: 0,
      };
    };

    const layout = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      cell = width < 640 ? 6 : 8;
      cols = Math.max(24, Math.ceil(width / cell));
      rows = Math.max(22, Math.ceil(height / cell));

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      seedMoon();
    };

    const spawnMeteor = (gx: number, gy: number, countIt: boolean) => {
      const colors = ["#d7ff69", "#f4f0e8", "#8ed1f5", "#ffb37a"];
      const dir = gx > cols * 0.55 ? -1 : 1;
      meteors.push({
        x: gx,
        y: Math.min(gy, rows - 10),
        vx: dir * (0.45 + Math.random() * 0.25),
        vy: 0.16 + Math.random() * 0.1,
        life: 1,
        maxLife: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
      if (meteors.length > 10) meteors.shift();
      if (countIt) setMeteorCount((n) => n + 1);
    };

    launchMeteorRef.current = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const gx = (clientX - rect.left) / cell;
      const gy = (clientY - rect.top) / cell;
      spawnMeteor(gx, gy, true);
    };

    const px = (gx: number, gy: number, color: string) => {
      const ix = Math.round(gx);
      const iy = Math.round(gy);
      if (ix < -2 || ix > cols + 2 || iy < -2 || iy > rows + 2) return;
      ctx.fillStyle = color;
      ctx.fillRect(ix * cell, iy * cell, cell, cell);
    };

    const groundY = (gx: number) => {
      const idx = Math.max(0, Math.min(surfaceHeight.length - 1, Math.round(gx)));
      return rows - (surfaceHeight[idx] ?? 5);
    };

    const step = (dt: number, t: number) => {
      const s = Math.min(dt, 0.05) * 60;

      // Occasional ambient shooting star
      nextAutoMeteor -= dt;
      if (nextAutoMeteor <= 0) {
        nextAutoMeteor = 5 + Math.random() * 6;
        spawnMeteor(
          cols * (0.15 + Math.random() * 0.7),
          2 + Math.random() * 5,
          false,
        );
      }

      // Update meteors
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * s;
        m.y += m.vy * s;
        m.life -= 0.022 * s;
        if (m.life <= 0 || m.y >= groundY(m.x) - 1) {
          meteors.splice(i, 1);
        }
      }

      // Update rover patrol
      if (rover.pause > 0) {
        rover.pause -= dt;
      } else {
        rover.x += rover.dir * 0.028 * s;
        if (Math.random() < 0.08 * s) {
          dust.push({
            x: rover.x - rover.dir * 1.5,
            y: groundY(rover.x) - 1,
            life: 1,
          });
        }
        if (rover.x >= rover.maxX) {
          rover.x = rover.maxX;
          rover.dir = -1;
          rover.pause = 2.0;
        } else if (rover.x <= rover.minX) {
          rover.x = rover.minX;
          rover.dir = 1;
          rover.pause = 1.8;
        }
      }

      // Update rover dust
      for (let i = dust.length - 1; i >= 0; i--) {
        dust[i].life -= 0.03 * s;
        if (dust[i].life <= 0) dust.splice(i, 1);
      }

      // Keep unused t warning away
      void t;
    };

    const draw = (t: number) => {
      // Deep space background matching /work (#0b0a14)
      ctx.fillStyle = "#0b0a14";
      ctx.fillRect(0, 0, width, height);

      // Twinkling pixel stars
      for (const st of stars) {
        const alpha = st.twinkle
          ? 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + st.phase))
          : 0.45;
        ctx.save();
        ctx.globalAlpha = alpha;
        px(st.x, st.y, st.color);
        ctx.restore();
      }

      // Distant pixel Earth in upper-right sky
      if (cols >= 44) {
        const ex = cols - 10;
        const ey = 5;
        const earthPixels: Array<[number, number, string]> = [
          [-1, -2, "#4f9fd6"], [0, -2, "#7ec8f2"], [1, -2, "#4f9fd6"],
          [-2, -1, "#4f9fd6"], [-1, -1, "#54ab54"], [0, -1, "#7ec8f2"], [1, -1, "#f4f0e8"], [2, -1, "#3578a8"],
          [-2, 0, "#3578a8"], [-1, 0, "#54ab54"], [0, 0, "#54ab54"], [1, 0, "#4f9fd6"], [2, 0, "#245780"],
          [-2, 1, "#245780"], [-1, 1, "#3578a8"], [0, 1, "#7ec8f2"], [1, 1, "#54ab54"], [2, 1, "#1e4263"],
          [-1, 2, "#1e4263"], [0, 2, "#245780"], [1, 2, "#1e4263"],
        ];
        ctx.save();
        ctx.globalAlpha = 0.82;
        for (const [dx, dy, col] of earthPixels) {
          px(ex + dx, ey + dy, col);
        }
        ctx.restore();
      }

      // Shooting stars / meteors
      for (const m of meteors) {
        for (let tail = 0; tail < 5; tail++) {
          const a = Math.max(0, m.life * (1 - tail * 0.2));
          ctx.save();
          ctx.globalAlpha = a;
          px(m.x - m.vx * tail * 2.2, m.y - m.vy * tail * 2.2, tail === 0 ? "#ffffff" : m.color);
          ctx.restore();
        }
      }

      // Rolling cratered lunar terrain
      for (let x = 0; x < cols; x++) {
        const top = groundY(x);
        for (let y = top; y < rows; y++) {
          const depth = y - top;
          const col =
            depth === 0
              ? "#6b698a"
              : depth === 1
                ? "#43415e"
                : depth === 2
                  ? "#2c2a42"
                  : "#1d1b2e";
          px(x, y, col);
        }
      }

      // Pixel craters
      for (const c of craters) {
        const cy = groundY(c.x) + c.yOffset;
        for (let dx = -c.radius; dx <= c.radius; dx++) {
          px(c.x + dx, cy, "#181726");
          if (Math.abs(dx) < c.radius) {
            px(c.x + dx, cy + 1, "#232136");
          }
        }
        px(c.x - c.radius, cy - 1, "#7c7a9e");
      }

      // Tiny lunar lander on the left ridge
      const ly = groundY(landerX);
      px(landerX - 2, ly - 1, "#a29c93");
      px(landerX + 2, ly - 1, "#a29c93");
      px(landerX - 1, ly - 2, "#ffd23f");
      px(landerX, ly - 2, "#ffd23f");
      px(landerX + 1, ly - 2, "#ffd23f");
      px(landerX - 1, ly - 3, "#f4f0e8");
      px(landerX, ly - 3, "#8ed1f5");
      px(landerX + 1, ly - 3, "#f4f0e8");
      px(landerX, ly - 4, "#a29c93");

      // Planted lime flag fluttering gently on the right ridge
      const fy = groundY(flagX);
      px(flagX, fy - 1, "#a29c93");
      px(flagX, fy - 2, "#a29c93");
      px(flagX, fy - 3, "#a29c93");
      px(flagX, fy - 4, "#f4f0e8");
      const flutter = Math.sin(t * 3.2) > 0 ? 0 : 1;
      px(flagX + 1, fy - 4, "#d7ff69");
      px(flagX + 2, fy - 4 + (flutter ? 0 : 1), "#d7ff69");
      px(flagX + 1, fy - 3, "#b4e048");

      // Rover dust puffs
      for (const d of dust) {
        ctx.save();
        ctx.globalAlpha = d.life * 0.45;
        px(d.x, d.y, "#8d8bad");
        ctx.restore();
      }

      // Little pixel moon rover rolling along the surface
      const rx = Math.round(rover.x);
      const ry = groundY(rx);
      const blink = Math.floor(t * 3) % 2 === 0;
      px(rx - 1, ry - 1, "#141414"); // back wheel
      px(rx + 1, ry - 1, "#141414"); // front wheel
      px(rx - 1, ry - 2, "#f4f0e8");
      px(rx, ry - 2, "#f4f0e8");
      px(rx + 1, ry - 2, "#8ed1f5");
      px(rx + rover.dir, ry - 3, "#a29c93"); // mast
      px(rx + rover.dir, ry - 4, blink ? "#ff5a26" : "#d7ff69"); // antenna beacon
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

    startLoop();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const handleClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    const target = ev.target as HTMLElement;
    if (target.closest("a, button")) return;
    launchMeteorRef.current?.(ev.clientX, ev.clientY);
  };

  return (
    <footer className="border-t-2 border-cream/15 bg-space text-cream">
      <div
        ref={hostRef}
        onClick={handleClick}
        className="relative cursor-pointer select-none overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        {/* Subtle legibility wash behind upper text, keeping lunar surface crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0a14]/65 via-[#0b0a14]/35 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-24 pt-14 sm:px-8 sm:pb-28 sm:pt-16">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-md">
              <p className="kicker text-lime">Open to new opportunities</p>
              <p className="display mt-3 text-3xl leading-[1.05] text-cream sm:text-4xl">
                {site.name}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-cream/80">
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
                    className="tap border-2 border-cream/30 bg-space/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-lime hover:bg-lime hover:text-ink"
                  >
                    {social.label}
                  </a>
                ))}
                <Link
                  href="/work"
                  className="tap border-2 border-cream/30 bg-space/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-cream hover:bg-cream hover:text-ink"
                >
                  Work
                </Link>
                <Link
                  href="/about"
                  className="tap border-2 border-cream/30 bg-space/80 px-3 font-mono text-[12px] uppercase tracking-wider text-cream transition-colors hover:border-cream hover:bg-cream hover:text-ink"
                >
                  About
                </Link>
              </div>

              <span className="inline-flex items-center gap-2 border-2 border-cream/25 bg-space/85 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cream/75">
                <span className="size-1.5 bg-lime" />
                {meteorCount > 0
                  ? `${meteorCount} shooting ${meteorCount === 1 ? "star" : "stars"} launched · click sky for more`
                  : "Click sky to launch a shooting star"}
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
