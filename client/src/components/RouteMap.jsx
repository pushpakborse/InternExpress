// Every line enters on the left and leaves on the right, well inside the top and bottom edges.
const LINES = [
  { color: '#2bc48a', path: 'M-20 280 H110 L200 370 H620 L700 290 H820', delay: 0.45 },
  { color: '#a66bff', path: 'M-20 80 H90 L260 250 H480 L590 140 H820', delay: 0.15 },
  { color: '#ffb224', path: 'M-20 340 H470 L740 70 H820', delay: 0.3 },
  { color: '#4d7cff', path: 'M-20 210 H140 L230 120 H420 L530 230 H820', delay: 0 },
];

const STATIONS = [
  [180, 170],
  [170, 340],
  [325, 120],
  [370, 250],
  [330, 340],
  [430, 370],
  [515, 215],
  [580, 230],
  [670, 140],
];

function MapLayer({ className, children }) {
  return (
    <svg
      className={`route-map ${className}`}
      viewBox="0 55 800 330"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Decorative metro map. The lines draw themselves once. */
export default function RouteMap() {
  return (
    <MapLayer className="route-map--lines">
      {LINES.map(({ color, path, delay }) => (
        <path
          key={color}
          className="route-map__line"
          d={path}
          pathLength="1"
          stroke={color}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      {STATIONS.map(([x, y], index) => (
        <circle
          key={`${x}-${y}`}
          className="route-map__station"
          cx={x}
          cy={y}
          r="11"
          style={{ animationDelay: `${0.9 + index * 0.08}s` }}
        />
      ))}
    </MapLayer>
  );
}

/** Trains for the map. A separate layer, so that moving them never redraws the lines. */
export function RouteMapTrains() {
  return (
    <MapLayer className="route-map--trains">
      {LINES.map(({ color, path }, index) => (
        <circle
          key={color}
          className="route-map__train"
          r="6"
          style={{
            offsetPath: `path('${path}')`,
            animationDelay: `${1.8 + index * 0.9}s`,
            animationDuration: `${9 + index * 2}s`,
          }}
        />
      ))}
    </MapLayer>
  );
}
