/** Theme colours, mixed. The scenes follow light and dark by themselves. */
const mix = (a: string, share: number, b: string) =>
  `color-mix(in oklab, var(--${a}) ${share}%, ${b === "black" ? b : `var(--${b})`})`;

/** Light in both modes. */
const pale = "light-dark(var(--card), var(--foreground))";
/** Dark in both modes. */
const dark = "light-dark(var(--foreground), var(--background))";
const coral = mix("destructive", 75, "card");
const sand = mix("destructive", 22, "card");

const picture = {
  viewBox: "0 0 480 270",
  preserveAspectRatio: "xMidYMid slice",
  role: "img",
  className: "block size-full",
} as const;

function Fish({
  x,
  y,
  size = 1,
  fill,
}: Record<"x" | "y", number> & { size?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-26 0q22-26 52 0-30 26-52 0zM-20 0l-22-16v32z" fill={fill} />
      <circle cx="12" cy="-4" r="3" fill={dark} />
    </g>
  );
}

/** Down through the water: the surface, the reef and the deep. */
export const scenes = [
  {
    picture: (
      <svg {...picture} aria-label="A small boat on a calm sea">
        <rect width="480" height="270" fill={mix("accent", 70, "card")} />
        <circle cx="366" cy="78" r="36" fill={coral} />
        <path d="M52 84q10-22 34-14 14-22 38-8 28-4 28 22z" fill={pale} />
        <path d="M146 150h150l-26 44h-96z" fill="var(--foreground)" />
        <path d="M214 34v104h-74z" fill={coral} />
        <path d="M224 58v80h54z" fill={pale} />
        <path d="M216 34h6v118h-6z" fill="var(--foreground)" />
        <path
          d="M0 184q30-16 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0v86H0z"
          fill={mix("primary", 60, "card")}
        />
        <path
          d="M-30 218q30-16 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0v60H-30z"
          fill={mix("primary", 85, "card")}
        />
      </svg>
    ),
  },
  {
    picture: (
      <svg {...picture} aria-label="Fish over a coral reef">
        <rect width="480" height="270" fill={mix("primary", 42, "card")} />
        <path
          d="M90 0h60L70 270H-30zM250 0h40l-20 270h-90z"
          fill={pale}
          opacity="0.25"
        />
        <path d="M0 236q120-34 250-10t230-14v58H0z" fill={sand} />
        <path
          d="M84 240v-64m0 34q-30-4-30-38m30 20q30-2 30-36M392 236v-86m0 48q-34-6-34-44m34 20q30-4 30-40"
          fill="none"
          stroke={coral}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M160 246q-14-30 0-54t0-46M182 246q12-26 0-44t2-34M310 236q-12-24 0-44t0-40"
          fill="none"
          stroke={mix("primary", 70, "foreground")}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <Fish x={236} y={92} size={1.4} fill={coral} />
        <Fish x={330} y={62} size={0.8} fill={pale} />
        <Fish x={130} y={66} size={0.8} fill={pale} />
        <Fish x={278} y={150} size={0.7} fill={pale} />
      </svg>
    ),
  },
  {
    picture: (
      <svg {...picture} aria-label="A jellyfish in the dark deep sea">
        <rect width="480" height="270" fill={mix("primary", 60, "black")} />
        <path
          d="M0 250q70-60 150-20t180-10 150 0v50H0z"
          fill={mix("primary", 42, "black")}
        />
        <path
          d="M196 134q-14 34 4 60t-4 52M226 136q-10 36 4 60t-2 58M256 136q12 34-2 60t4 58M284 134q14 32-2 58t6 50"
          fill="none"
          stroke={coral}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M166 128q4-86 74-86t74 86q-18 16-37 0-18 16-37 0-18 16-37 0-19 16-37 0z"
          fill={coral}
        />
        <path
          d="M192 108q6-40 40-46"
          fill="none"
          stroke={pale}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <g fill={mix("primary", 70, "card")}>
          <circle cx="82" cy="78" r="6" />
          <circle cx="112" cy="156" r="4" />
          <circle cx="386" cy="60" r="5" />
          <circle cx="410" cy="142" r="7" />
          <circle cx="356" cy="190" r="4" />
        </g>
      </svg>
    ),
  },
];
