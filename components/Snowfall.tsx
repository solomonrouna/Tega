const colors = ["#a9c4dc", "#9bb8d3", "#c3d6e8"];

// 30 flakes. Every number comes from the flake's position (i),
// so the server and browser draw exactly the same thing.
const flakes = Array.from({ length: 30 }, (_, i) => {
  const size = 10 + ((i * 7) % 6) * 4; // 10px to 30px
  return {
    left: (i * 37) % 100,
    size,
    color: colors[i % 3],
    opacity: size < 16 ? 0.65 : 0.95, // small ones look far away
    fall: 10 + ((i * 5) % 9), // seconds to fall
    spin: 6 + ((i * 4) % 6), // seconds per full turn
    delay: -((i * 3) % 14), // negative = already falling on load
    drift: ((i * 11) % 80) - 40, // sideways wobble in px
    reverse: i % 2 === 0, // some spin the other way
  };
});

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              color: f.color,
              opacity: f.opacity,
              animationDuration: `${f.fall}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          <svg
            className="flake-icon"
            viewBox="-12 -12 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            style={{
              animationDuration: `${f.spin}s`,
              animationDirection: f.reverse ? "reverse" : "normal",
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((a) => (
              <path
                key={a}
                transform={`rotate(${a * 60})`}
                d="M0 0 L0 -10 M0 -6.5 L-3 -9.5 M0 -6.5 L3 -9.5 M0 -3.5 L-2 -5.5 M0 -3.5 L2 -5.5"
              />
            ))}
          </svg>
        </span>
      ))}
    </div>
  );
}