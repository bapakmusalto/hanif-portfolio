"use client";

import { useEffect, useRef } from "react";

const CELL = 30;

type Cell = {
  el: HTMLSpanElement;
  l: number;
  t: number;
  r: number;
  b: number;
  heat: number;
};

export function CtaGrid() {
  const host = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hostEl = host.current;
    const gridEl = grid.current;
    const surfaceEl = hostEl?.parentElement;
    if (!hostEl || !gridEl || !surfaceEl) return;

    // Pointer-only: touch devices and reduced motion get a static surface.
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cells: Cell[] = [];
    let raf = 0;
    let px = 0;
    let py = 0;
    let hasPrev = false;

    const build = () => {
      const w = hostEl.clientWidth;
      const h = hostEl.clientHeight;
      if (!w || !h) return;

      const cols = Math.max(1, Math.ceil(w / CELL));
      const rows = Math.max(1, Math.ceil(h / CELL));

      gridEl.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      gridEl.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

      const frag = document.createDocumentFragment();
      cells = [];

      for (let i = 0; i < cols * rows; i++) {
        const el = document.createElement("span");
        el.style.opacity = "0";
        el.className = "block bg-ink";
        frag.appendChild(el);
        cells.push({ el, l: 0, t: 0, r: 0, b: 0, heat: 0 });
      }

      gridEl.replaceChildren(frag);
      measure();
    };

    const measure = () => {
      const hr = hostEl.getBoundingClientRect();
      for (const c of cells) {
        const r = c.el.getBoundingClientRect();
        c.l = r.left - hr.left;
        c.t = r.top - hr.top;
        c.r = r.right - hr.left;
        c.b = r.bottom - hr.top;
      }
    };

    // slab method: does the segment cross this rect?
    const crosses = (c: Cell, x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      let enter = 0;
      let exit = 1;

      if (Math.abs(dx) < 1e-6) {
        if (x1 < c.l || x1 > c.r) return false;
      } else {
        let a = (c.l - x1) / dx;
        let b = (c.r - x1) / dx;
        if (a > b) [a, b] = [b, a];
        enter = Math.max(enter, a);
        exit = Math.min(exit, b);
      }

      if (Math.abs(dy) < 1e-6) {
        if (y1 < c.t || y1 > c.b) return false;
      } else {
        let a = (c.t - y1) / dy;
        let b = (c.b - y1) / dy;
        if (a > b) [a, b] = [b, a];
        enter = Math.max(enter, a);
        exit = Math.min(exit, b);
      }

      return enter <= exit;
    };

    let last = 0;

    const decay = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      let alive = false;
      const k = Math.exp(-dt / 220);

      for (const c of cells) {
        if (c.heat > 0.03) {
          c.heat *= k;
          c.el.style.opacity = String(c.heat);
          alive = true;
        } else if (c.heat !== 0) {
          c.heat = 0;
          c.el.style.opacity = "0";
        }
      }

      if (alive) raf = requestAnimationFrame(decay);
      else last = 0;
    };

    const onMove = (ev: PointerEvent) => {
      const hr = hostEl.getBoundingClientRect();
      const x = ev.clientX - hr.left;
      const y = ev.clientY - hr.top;
      const x1 = hasPrev ? px : x;
      const y1 = hasPrev ? py : y;

      let hit = false;
      for (const c of cells) {
        if (crosses(c, x1, y1, x, y)) {
          c.heat = 1;
          c.el.style.opacity = "1";
          hit = true;
        }
      }

      px = x;
      py = y;
      hasPrev = true;

      if (hit && !raf) raf = requestAnimationFrame(decay);
    };

    const onLeave = () => {
      hasPrev = false;
    };

    const ro = new ResizeObserver(() => {
      build();
      hasPrev = false;
    });

    build();
    ro.observe(hostEl);
    surfaceEl.addEventListener("pointermove", onMove);
    surfaceEl.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onLeave, { passive: true });

    return () => {
      ro.disconnect();
      surfaceEl.removeEventListener("pointermove", onMove);
      surfaceEl.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onLeave);
      if (raf) cancelAnimationFrame(raf);
      gridEl.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div ref={grid} className="grid h-full w-full gap-[2px] p-[1px]" />
    </div>
  );
}
