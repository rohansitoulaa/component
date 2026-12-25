import type { Business } from "../../lib/business-type";

const trees = [
  [28, 40],
  [44, 30],
  [60, 44],
  [92, 34],
  [108, 50],
  [126, 36],
  [262, 40],
  [282, 28],
  [300, 46],
  [330, 34],
  [352, 52],
  [374, 36],
  [356, 82],
  [376, 96],
  [240, 262],
  [258, 276],
  [276, 258],
  [346, 266],
  [368, 254],
  [380, 276],
  [30, 262],
  [48, 276],
  [66, 260],
];

/**
 * A drawn country with the roads to your towns: hills, a creek and woods. It
 * isn't a real map, so keep the towns about where they lie from each other.
 */
export function TownMap({
  town,
  places,
}: {
  /** Where the business is. */
  town: string;
  places: Business["area"]["places"];
}) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={`A map of the towns round ${town}`}
      className="size-full bg-muted"
    >
      <g className="fill-secondary">
        <path d="M0 0H176C168 34 138 62 96 66S24 82 0 74Z" />
        <path d="M400 0H236C240 30 268 62 312 64S372 98 400 112Z" />
        <path d="M400 300H214C218 268 252 246 296 250S374 236 400 222Z" />
      </g>
      <g className="stroke-border" strokeWidth="1.5">
        <path d="M0 52C30 58 66 56 96 46S142 20 148 0" />
        <path d="M0 30C28 36 58 34 82 26S112 10 116 0" />
        <path d="M400 86C378 70 350 50 318 46S268 22 264 0" />
        <path d="M400 58C382 46 356 30 330 28S298 14 294 0" />
      </g>
      {/* Solid, so nothing is darker where two lines meet. */}
      <g className="stroke-[color-mix(in_oklab,var(--primary)_35%,var(--muted))]">
        <path
          d="M400 142C352 150 330 184 288 188S232 196 206 214S168 250 128 246S48 226 0 238"
          strokeWidth="9"
        />
        <path d="M196 0C206 22 246 60 240 92S262 146 268 188" strokeWidth="4" />
      </g>
      <g
        className="stroke-[color-mix(in_oklab,var(--muted-foreground)_45%,var(--muted))]"
        strokeWidth="5"
      >
        {places.map(({ name, road }) => road && <path key={name} d={road} />)}
      </g>
      <g
        className="stroke-[color-mix(in_oklab,var(--muted-foreground)_70%,var(--muted))]"
        strokeWidth="1.5"
      >
        {trees.map(([x, y]) => (
          <path key={`${x} ${y}`} d={`M${x} ${y}v5m-5-2 5-12 5 12Z`} />
        ))}
      </g>
    </svg>
  );
}
