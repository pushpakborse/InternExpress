const LINES = [
  { color: '#a66bff', path: 'M-20 170 H170 L300 300 V470 L420 590 H640', delay: 0.15 },
  { color: '#ffb224', path: 'M-20 240 H150 L250 340 H420 L520 240 V-20', delay: 0.3 },
  { color: '#2bc48a', path: 'M-20 640 H150 L260 530 H450 L640 340', delay: 0.45 },
  { color: '#4d7cff', path: 'M60 820 V560 L210 410 H360 L470 300 V120 L560 30 H640', delay: 0 },
];

const STATIONS = [
  [100, 170],
  [150, 240],
  [300, 410],
  [60, 640],
  [470, 290],
  [300, 530],
  [520, 120],
  [420, 590],
  [210, 410],
];

function MapLayer({ className, children }) {
  return (
    <svg
      className={`route-map ${className}`}
      viewBox="0 0 600 800"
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
