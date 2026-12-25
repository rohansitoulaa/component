/** Theme colours, mixed. The scenes follow light and dark by themselves. */
const mix = (a: string, share: number, b: string) =>
  `color-mix(in oklab, var(--${a}) ${share}%, ${b === "black" ? b : `var(--${b})`})`;

/** Light in both modes. */
const pale = "light-dark(var(--card), var(--foreground))";

type Light = {
  label: string;
  sky: string;
  /** From the furthest hill to the nearest. */
  hills: [string, string, string];
  disc: string;
  /** How high the sun or the moon stands. */
  height: number;
  stars?: boolean;
};

/** The same valley at three times of the day. */
function Valley({ label, sky, hills, disc, height, stars }: Light) {
  return (
    <svg
      viewBox="0 0 480 270"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="block size-full"
    >
      <rect width="480" height="270" fill={sky} />
      {stars && (
        <path
          d="M70 50h.1M130 92h.1M196 38h.1M262 78h.1M404 46h.1M438 104h.1M34 118h.1M372 122h.1"
          stroke={disc}
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      <circle cx="320" cy={height} r="38" fill={disc} />
      <path
        d="M0 164l84-60 70 50 92-84 98 88 60-40 76 52v100H0z"
        fill={hills[0]}
      />
      <path d="M0 200q110-60 230-14t250-24v108H0z" fill={hills[1]} />
      <path d="M0 246q150-50 290-16t190-8v48H0z" fill={hills[2]} />
      <path
        d="M96 162l22 62H74zM138 176l18 50h-36zM398 160l24 70h-48z"
        fill={hills[2]}
      />
    </svg>
  );
}

export const scenes = [
  {
    picture: (
      <Valley
        label="A valley in the morning"
        sky={mix("accent", 75, "card")}
        disc={pale}
        height={66}
        hills={[
          mix("primary", 35, "card"),
          mix("primary", 65, "card"),
          mix("primary", 60, "black"),
        ]}
      />
    ),
  },
  {
    picture: (
      <Valley
        label="The valley at sunset"
        sky={mix("destructive", 38, "card")}
        disc={pale}
        height={104}
        hills={[
          mix("destructive", 70, "card"),
          mix("destructive", 82, "black"),
          mix("destructive", 58, "black"),
        ]}
      />
    ),
  },
  {
    picture: (
      <Valley
        label="The valley at night"
        sky={mix("ring", 48, "black")}
        disc={pale}
        height={52}
        stars
        hills={[
          mix("ring", 72, "black"),
          mix("ring", 40, "black"),
          mix("ring", 28, "black"),
        ]}
      />
    ),
  },
];
