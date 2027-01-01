import type { CSSProperties } from "react";

/**
 * 1-bit pixel marks — 10x10 grids where "#" is an ink pixel and "." is empty.
 */
export const PIXEL_ICONS: Record<string, { label: string; rows: string[] }> = {
  person: {
    label: "Person",
    rows: [
      "..........",
      "...####...",
      "..######..",
      "..######..",
      "...####...",
      "..........",
      ".########.",
      "##########",
      "##########",
      "##########",
    ],
  },
  merge: {
    label: "Merge",
    rows: [
      "..........",
      "##......##",
      ".##....##.",
      "..##..##..",
      "...####...",
      "....##....",
      "....##....",
      "....##....",
      "....##....",
      "....##....",
    ],
  },
  window: {
    label: "Window",
    rows: [
      "..........",
      "##########",
      "#........#",
      "#..##..##.",
      "#..##..##.",
      "##########",
      "#........#",
      "#..##..##.",
      "##########",
      "..........",
    ],
  },
  flask: {
    label: "Lab",
    rows: [
      "..........",
      "....##....",
      "....##....",
      "....##....",
      "...####...",
      "...#..#...",
      "..#....#..",
      "..#....#..",
      ".#......#.",
      "##########",
    ],
  },
  cup: {
    label: "Cup",
    rows: [
      "..........",
      ".#..#..#..",
      ".#..#..#..",
      "..........",
      "##########",
      "#........#",
      "#........#",
      ".#......#.",
      "..######..",
      "..........",
    ],
  },
  chart: {
    label: "Chart",
    rows: [
      "..........",
      "........#.",
      "........#.",
      "......#.#.",
      "......#.#.",
      "....#.#.#.",
      "..#.#.#.#.",
      "..#.#.#.#.",
      "..#.#.#.#.",
      "##########",
    ],
  },
  mobile: {
    label: "Mobile",
    rows: [
      "..######..",
      "..#....#..",
      "..#.##.#..",
      "..#....#..",
      "..#....#..",
      "..#....#..",
      "..#....#..",
      "..######..",
      "..#.##.#..",
      "..######..",
    ],
  },
  rocket: {
    label: "Rocket",
    rows: [
      "....##....",
      "...####...",
      "..##..##..",
      "..######..",
      "..#.##.#..",
      "..######..",
      ".########.",
      "##.####.##",
      "#..#..#..#",
      "....##....",
    ],
  },
  cart: {
    label: "Commerce",
    rows: [
      "..........",
      "##........",
      ".########.",
      ".#......#.",
      "..#....#..",
      "..######..",
      "..........",
      "..##..##..",
      "..##..##..",
      "..........",
    ],
  },
  doc: {
    label: "Doc",
    rows: [
      ".######...",
      ".#....##..",
      ".#.....##.",
      ".#.###..#.",
      ".#......#.",
      ".#.####.#.",
      ".#......#.",
      ".#.###..#.",
      ".#......#.",
      ".########.",
    ],
  },
  spark: {
    label: "AI / Spark",
    rows: [
      "....##....",
      "....##....",
      "...####...",
      "..######..",
      "##########",
      "##########",
      "..######..",
      "...####...",
      "....##....",
      "....##....",
    ],
  },
  gear: {
    label: "System",
    rows: [
      "....##....",
      ".#.####.#.",
      "..##..##..",
      ".##....##.",
      "###....###",
      "###....###",
      ".##....##.",
      "..##..##..",
      ".#.####.#.",
      "....##....",
    ],
  },
};

export const PIXEL_ICON_KEYS = Object.keys(PIXEL_ICONS);

const SLUG_DEFAULT_ICON: Record<string, string> = {
  "komtim-kelola-partner": "person",
  "komlabs-kelola-creator-merge": "merge",
  "haire-ai-job-hunter": "spark",
  "komlabs-multi-platform-expansion": "flask",
  "komtim-churn-request-billing": "gear",
  "komtim-overtime-approval-engine": "mobile",
  "komtim-by-komerce": "window",
  "komlabs-by-komerce": "flask",
  "nescafe-outlet-franchise": "cup",
  "tenderai-crm": "chart",
};

export function resolveIconKey(slug: string, icon?: string): string {
  if (icon && PIXEL_ICONS[icon]) return icon;
  return SLUG_DEFAULT_ICON[slug] ?? "window";
}

type Props = {
  slug: string;
  icon?: string;
  className?: string;
  style?: CSSProperties;
};

export function ProjectIcon({ slug, icon, className, style }: Props) {
  const key = resolveIconKey(slug, icon);
  const rows = PIXEL_ICONS[key]?.rows ?? PIXEL_ICONS.window.rows;
  const width = rows[0].length;
  const height = rows.length;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "#" ? (
            <rect
              key={`${x}:${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill="currentColor"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
