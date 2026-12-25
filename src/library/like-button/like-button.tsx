"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const heart =
  "M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.8c0 6.2-8.5 11.1-8.5 11.1Z";

const numbers = new Intl.NumberFormat("en");

/** How long the longest particle flies, in seconds. */
const flight = 0.65;

/** One ring and its particles. It says when the last one is gone. */
function Burst({
  color,
  particles,
  spread,
  onEnd,
}: {
  color: string;
  particles: number;
  spread: number;
  onEnd: () => void;
}) {
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    const timer = setTimeout(() => end(), flight * 1000 + 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className="absolute top-1/2 left-1/2">
      <motion.span
        className="absolute -top-5 -left-5 size-10 rounded-full border-2"
        style={{ borderColor: color }}
        initial={{ scale: 0.3, opacity: 1 }}
        animate={{ scale: 1.15, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      {Array.from({ length: particles }, (_, index) => {
        const angle = (index / particles) * Math.PI * 2 - Math.PI / 2;
        const distance = spread * (index % 2 === 0 ? 1 : 0.75);
        return (
          <motion.span
            key={index}
            className="absolute -top-0.75 -left-0.75 size-1.5 rounded-full"
            style={{ backgroundColor: color }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              scale: 0,
              opacity: [1, 1, 0],
            }}
            transition={{ duration: flight, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

export interface LikeButtonProps extends Omit<
  ComponentProps<"button">,
  "onClick" | "children"
> {
  /** Liked or not, when the parent keeps the state. */
  liked?: boolean;
  /** The starting state, when the button keeps its own. */
  defaultLiked?: boolean;
  /** Called with the new state. */
  onLikedChange?: (liked: boolean) => void;
  /** Likes from everyone else. This person's like is added on top. */
  count?: number;
  /** The name screen readers hear. */
  label?: string;
  /** Any CSS colour, for the heart and the burst. */
  color?: string;
  /** How many particles fly out. */
  particles?: number;
  /** How far they fly, in pixels. */
  spread?: number;
}

export function LikeButton({
  liked,
  defaultLiked = false,
  onLikedChange,
  count,
  label = "Like",
  color = "var(--destructive)",
  particles = 8,
  spread = 26,
  className,
  ...props
}: LikeButtonProps) {
  const [ownLiked, setOwnLiked] = useState(defaultLiked);
  // The bursts in the air. Taking the like back lets them finish.
  const [bursts, setBursts] = useState<number[]>([]);
  const [presses, setPresses] = useState(0);
  const scale = useMotionValue(1);
  const reducedMotion = useReducedMotion();
  const on = liked ?? ownLiked;
  const total = count === undefined ? undefined : count + (on ? 1 : 0);

  /** Pushes the heart in from the size it has now, and lets it spring back. */
  function beat(liking: boolean) {
    animate(scale, 1, {
      type: "spring",
      stiffness: 500,
      damping: 32,
      velocity: (liking ? -20 : -10) * Math.min(scale.get(), 1),
    });
  }

  return (
    <button
      {...props}
      type="button"
      aria-pressed={on}
      onClick={() => {
        if (!reducedMotion) {
          beat(!on);
          if (!on) setBursts([...bursts, presses]);
          setPresses(presses + 1);
        }
        setOwnLiked(!on);
        onLikedChange?.(!on);
      }}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-foreground transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:hover:bg-accent enabled:hover:text-accent-foreground motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150",
        className,
      )}
    >
      <span className="sr-only">
        {label}
        {total !== undefined && `, ${numbers.format(total)}`}
      </span>
      <span aria-hidden className="relative grid size-6 place-items-center">
        {bursts.map((id) => (
          <Burst
            key={id}
            color={color}
            particles={particles}
            spread={spread}
            onEnd={() =>
              setBursts((current) => current.filter((each) => each !== id))
            }
          />
        ))}
        <motion.svg
          viewBox="0 0 24 24"
          className="relative size-6"
          style={{ scale }}
        >
          <path
            d={heart}
            fill={on ? color : "transparent"}
            stroke={on ? color : "currentColor"}
            strokeWidth="1.75"
            strokeLinejoin="round"
            className="motion-reduce:transition-[fill,stroke] motion-reduce:duration-150"
          />
        </motion.svg>
      </span>
      {total !== undefined && (
        <span aria-hidden className="relative overflow-hidden tabular-nums">
          <AnimatePresence mode="popLayout" initial={false} custom={on}>
            <motion.span
              key={total}
              className="inline-block motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0"
              custom={on}
              variants={{
                enter: (up: boolean) => ({ y: up ? "100%" : "-100%" }),
                leave: (up: boolean) => ({ y: up ? "-100%" : "100%" }),
              }}
              initial="enter"
              animate={{ y: 0 }}
              exit="leave"
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", bounce: 0, duration: 0.4 }
              }
            >
              {numbers.format(total)}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </button>
  );
}
