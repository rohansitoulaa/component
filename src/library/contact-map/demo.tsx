"use client";

import type { DemoProps } from "@/registry/define";
import { ContactMap } from "./contact-map";
import type meta from "./meta";

const yard = { label: "The yard", x: 37.5, y: 63.3 };

const places = [
  {
    name: "Marrow Creek",
    x: yard.x,
    y: yard.y,
    line: "That’s our town. Josie can be there before the kettle’s on.",
  },
  {
    name: "Tilden",
    x: 77,
    y: 38,
    road: "M150 190 C185 186 205 168 232 160 S282 146 308 114",
    line: "We’re in Tilden on Tuesdays. 25 minutes from the yard.",
  },
  {
    name: "Upper Sawyer",
    x: 53,
    y: 17,
    road: "M150 190 C150 160 176 146 180 118 S198 76 212 51",
    line: "Upper Sawyer is Wednesdays. 40 minutes, more behind a hay truck.",
  },
  {
    name: "Halfway",
    x: 15,
    y: 34,
    road: "M150 190 C128 176 112 168 98 146 S76 116 60 102",
    line: "We drive through Halfway every morning. Ten minutes.",
  },
  {
    name: "Pine Fork",
    x: 80,
    y: 78,
    road: "M150 190 C184 200 200 222 232 224 S292 222 320 234",
    line: "Pine Fork is Thursdays. 35 minutes, the last five on gravel.",
  },
];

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

/** The country round the yard: two hills, a creek, woods and the roads. */
function Drawing() {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="A map of the towns round Marrow Creek"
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
        {places.map(({ name, road }) => (
          <path key={name} d={road} />
        ))}
        <path d="M150 190C140 214 150 240 146 300" />
        <path d="M60 102C44 96 20 104 0 98" />
        <path d="M308 114C336 110 366 122 400 118" />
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

export default function Demo({
  town,
  closed,
  sending,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <ContactMap
      {...props}
      // Starts over when one of the options changes.
      key={`${town} ${sending}`}
      className="w-full"
      title="Where’s the roof?"
      places={places}
      yard={yard}
      map={<Drawing />}
      defaultTown={town === "none" ? undefined : town}
      text={
        closed
          ? {
              sent: (phone) =>
                `We’re shut today. Josie will ring ${phone} on Monday, before 9.`,
            }
          : undefined
      }
      details={{
        address: (
          <>
            14 Mill Road
            <br />
            Marrow Creek
          </>
        ),
        phone: { label: "(541) 555-0142", href: "tel:+15415550142" },
        email: "josie@thackle.example",
        hours: closed ? (
          <>
            Shut today
            <br />
            Back on Monday at 7
          </>
        ) : (
          <>
            Monday to Friday
            <br />7 to 5
          </>
        ),
      }}
      onSend={async () => {
        await new Promise((done) => setTimeout(done, 1200));
        if (sending === "fails") throw new Error("Not sent");
      }}
    />
  );
}
