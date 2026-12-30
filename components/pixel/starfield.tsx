type Star = {
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
};

// Deterministic PRNG so server and client render identical stars.
function makeStars(seed: number, count: number): Star[] {
  let state = seed;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };

  const colors = ["#f4f0e8", "#d7ff69", "#5453e2", "#ff3700"];

  return Array.from({ length: count }, (_, index) => {
    const roll = next();
    return {
      x: Math.round(next() * 1000) / 10,
      y: Math.round(next() * 1000) / 10,
      size: roll > 0.86 ? 4 : roll > 0.5 ? 2 : 1,
      color: colors[Math.floor(next() * colors.length)],
      delay: Math.round(next() * 28) / 10 + (index % 7) * 0.1,
    };
  });
}

const STARS = makeStars(20261229, 90);

export function PixelStarfield({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {STARS.map((star, index) => (
        <span
          key={index}
          className="pixel-star absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            backgroundColor: star.color,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
