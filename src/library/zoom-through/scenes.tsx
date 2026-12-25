/** Theme colours, mixed. The scenes follow light and dark by themselves. */
const mix = (a: string, share: number, b: string) =>
  `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

/** Light in both modes. */
const pale = "light-dark(var(--card), var(--foreground))";
const teal = "var(--primary)";
const ink = mix("foreground", 80, "primary");
const wall = mix("destructive", 30, "card");
const lamp = `color-mix(in oklab, var(--destructive) 14%, ${pale})`;
const wood = mix("destructive", 45, "foreground");

const picture = {
  viewBox: "0 0 480 270",
  preserveAspectRatio: "xMidYMid slice",
} as const;

function Cottage() {
  return (
    <>
      <rect width="480" height="270" fill={mix("primary", 45, "accent")} />
      <circle cx="92" cy="62" r="24" fill={lamp} />
      <path
        d="M0 176q90-72 190-26t290-50v170H0z"
        fill={mix("primary", 75, "foreground")}
      />
      <path d="M196 116h160v104H196z" fill={mix("card", 78, "primary")} />
      <path d="M300 48h22v44h-22z" fill={wood} />
      <path d="M176 122l100-70 100 70z" fill={wood} />
      <path d="M236 132h80v45h-80z" fill={wall} />
      <path
        d="M276 132v45M236 132h80v45h-80z"
        fill="none"
        stroke={ink}
        strokeWidth="3"
      />
      <path d="M204 158h24v62h-24z" fill={teal} />
      <path d="M0 216q160-22 480-4v58H0z" fill={ink} />
      <path d="M408 214v-44" stroke={wood} strokeWidth="8" />
      <path d="M408 84l34 92h-68zM52 122l28 98H24z" fill={ink} />
    </>
  );
}

/**
 * The window shows the room, and the painting in the room shows the cottage.
 * Both are a sixth of the width, so a zoom of 6 fits them exactly.
 */
export const scenes = [
  {
    point: { x: 59, y: 58.67 },
    picture: (
      <svg
        {...picture}
        role="img"
        aria-label="A cottage on a hill at dusk"
        className="block size-full"
      >
        <Cottage />
      </svg>
    ),
  },
  {
    point: { x: 63.5, y: 29.33 },
    picture: (
      <svg
        {...picture}
        role="img"
        aria-label="A room with a painting of the cottage above the sofa"
        className="block size-full"
      >
        <rect width="480" height="270" fill={wall} />
        <path d="M0 212h480v58H0z" fill={wood} />
        <path d="M247 59h94v59h-94z" fill={ink} />
        <svg {...picture} x="254" y="66" width="80" height="45">
          <Cottage />
        </svg>
        <path d="M94 106h8v112h-8z" fill={ink} />
        <path d="M72 62h52l18 50H54z" fill={lamp} />
        <path d="M70 214h56v8H70z" fill={ink} />
        <rect x="190" y="166" width="216" height="46" rx="14" fill={teal} />
        <rect
          x="174"
          y="184"
          width="248"
          height="40"
          rx="14"
          fill={mix("primary", 80, "foreground")}
        />
        <path d="M192 222h10v14h-10zM394 222h10v14h-10z" fill={ink} />
        <rect x="214" y="150" width="42" height="38" rx="8" fill={lamp} />
      </svg>
    ),
  },
];
