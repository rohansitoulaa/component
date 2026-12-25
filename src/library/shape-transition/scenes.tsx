import type { ReactNode } from "react";

/** Theme colours, mixed. The scenes follow light and dark by themselves. */
const mix = (a: string, share: number, b: string) =>
  `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

const red = mix("destructive", 80, "card");
const pink = mix("destructive", 30, "card");
const teal = "var(--primary)";
const ink = "var(--foreground)";
/** Light in both modes. */
const paper = "light-dark(var(--card), var(--foreground))";

function Dish({
  name,
  line,
  background,
  children,
}: {
  name: string;
  line: string;
  background: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex size-full items-center justify-between gap-[4%] px-[7%] text-foreground"
      style={{ background }}
    >
      <div className="min-w-0">
        <p className="text-xl leading-tight font-bold tracking-tight sm:text-2xl">
          {name}
        </p>
        <p className="mt-1 text-sm leading-snug">{line}</p>
      </div>
      <svg aria-hidden viewBox="0 0 200 200" className="h-[84%] shrink-0">
        {children}
      </svg>
    </div>
  );
}

/** Three dishes of a café. */
export const scenes = [
  {
    picture: (
      <Dish name="Tomato soup" line="Basil and toast" background={pink}>
        <circle cx="100" cy="100" r="92" fill={paper} />
        <circle cx="100" cy="100" r="68" fill={red} />
        <path
          d="M64 100a36 36 0 0 1 72 0 24 24 0 0 1-48 0 12 12 0 0 1 24 0"
          fill="none"
          stroke={paper}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M116 134q4-30 34-28-2 30-34 28zM112 140q-28 8-34-14 26-6 34 14z"
          fill={teal}
        />
      </Dish>
    ),
  },
  {
    picture: (
      <Dish
        name="Leek pie"
        line="Straight from the oven"
        background={mix("primary", 30, "card")}
      >
        <circle cx="100" cy="100" r="92" fill={paper} />
        <path
          d="M100 100V26a74 74 0 1 0 74 74z"
          fill={mix("destructive", 45, "secondary")}
        />
        <path d="M112 88V22a66 66 0 0 1 66 66z" fill={teal} />
        <path
          d="M100 100L48 48M100 100H26M100 100l-52 52M100 100v74M100 100l52 52"
          stroke={paper}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </Dish>
    ),
  },
  {
    picture: (
      <Dish
        name="Plum cake"
        line="The last three slices"
        background={mix("accent", 85, "card")}
      >
        <path d="M18 168h164v14H18z" fill={ink} />
        <path d="M34 108h132v60H34z" fill={pink} />
        <path d="M34 130h132v14H34z" fill={red} />
        <path
          d="M34 82h132v26q-11 18-22 0-11 18-22 0-11 18-22 0-11 18-22 0-11 18-22 0-11 18-22 0z"
          fill={paper}
        />
        <circle cx="66" cy="66" r="17" fill={teal} />
        <circle cx="100" cy="62" r="17" fill={red} />
        <circle cx="134" cy="66" r="17" fill={teal} />
      </Dish>
    ),
  },
];
