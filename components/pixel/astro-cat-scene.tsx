"use client";

/**
 * Pixel-art spacewalk scene:
 * Foreground astronaut cat tethered to the orbiting satellite further back in space.
 */
export function AstroCatScene({ className = "" }: { className?: string }) {
  // Stepped pixel tether cord curving from the cat's right side to the satellite behind it
  const tether: Array<[number, number, string]> = [
    [35, 31, "#d7ff69"],
    [37, 32, "#f4f0e8"],
    [39, 33, "#f4f0e8"],
    [41, 33, "#b8bfd1"],
    [43, 33, "#f4f0e8"],
    [45, 32, "#f4f0e8"],
    [47, 31, "#b8bfd1"],
    [49, 30, "#f4f0e8"],
    [51, 28, "#f4f0e8"],
    [53, 26, "#b8bfd1"],
    [55, 25, "#f4f0e8"],
    [57, 24, "#f4f0e8"],
    [59, 23, "#b8bfd1"],
    [61, 22, "#f4f0e8"],
    [63, 21, "#d7ff69"],
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative aspect-[16/10] select-none ${className}`}
    >
      {/* Twinkling stars + tether cord SVG layer */}
      <svg
        viewBox="0 0 96 60"
        shapeRendering="crispEdges"
        className="absolute inset-0 h-full w-full"
      >
        {/* Blue cross-star (left) */}
        <g className="pixel-star">
          <rect x="4" y="20" width="1" height="3" fill="#4f9fd6" />
          <rect x="3" y="21" width="3" height="1" fill="#4f9fd6" />
          <rect x="4" y="21" width="1" height="1" fill="#c8ecff" />
        </g>

        {/* Warm gold cross-star (upper-middle) */}
        <g className="pixel-star" style={{ animationDelay: "1.1s" }}>
          <rect x="48" y="6" width="1" height="3" fill="#ffd23f" />
          <rect x="47" y="7" width="3" height="1" fill="#ffd23f" />
          <rect x="48" y="7" width="1" height="1" fill="#ffffff" />
        </g>

        {/* Ambient micro stars */}
        <rect x="14" y="5" width="1" height="1" fill="#f4f0e8" opacity="0.7" />
        <rect x="36" y="8" width="1" height="1" fill="#ffb37a" opacity="0.65" />
        <rect x="88" y="10" width="1" height="1" fill="#d7ff69" opacity="0.7" />
        <rect x="91" y="44" width="1" height="1" fill="#f4f0e8" opacity="0.6" />
        <rect x="8" y="48" width="1" height="1" fill="#d7ff69" opacity="0.65" />
        <rect x="46" y="52" width="1" height="1" fill="#8ed1f5" opacity="0.65" />

        {/* Pixel tether cord connecting cat (foreground) to satellite (background) */}
        <g className="rocket-float">
          {tether.map(([x, y, fill]) => (
            <rect
              key={`t-${x}-${y}`}
              x={x}
              y={y}
              width="2"
              height="1"
              fill={fill}
              opacity="0.88"
            />
          ))}
        </g>
      </svg>

      {/* Background layer: Satellite further back in space (smaller for depth) */}
      <img
        src="/pixel/satellite.png"
        alt=""
        width={35}
        height={42}
        className="rocket-float absolute right-[4%] top-[4%] w-[32%] opacity-85 drop-shadow-[0_0_20px_rgba(126,200,242,0.14)]"
        style={{
          imageRendering: "pixelated",
          animationDelay: "0.9s",
        }}
      />

      {/* Foreground hero layer: Astronaut cat closer to camera (larger & crisp) */}
      <img
        src="/pixel/astro-cat.png?v=2"
        alt=""
        width={28}
        height={34}
        className="rocket-float absolute bottom-[4%] left-[10%] z-10 w-[40%] drop-shadow-[0_0_26px_rgba(244,240,232,0.14)]"
        style={{
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}
