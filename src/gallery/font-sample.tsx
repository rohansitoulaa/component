"use client";

import Link from "next/link";
import {
  createContext,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { fontFiles } from "./font-files";
import { focusRing, inputClass } from "./styles";

const longest = 80;
/** Browsers limit how often the address can change. */
const pause = 300;

const Text = createContext({
  text: "",
  setText: (() => {}) as (text: string) => void,
});

function readAddress() {
  const text = new URLSearchParams(window.location.search).get("text") ?? "";
  return text.slice(0, longest);
}

function toQuery(text: string) {
  return text.trim() ? `?text=${encodeURIComponent(text)}` : "";
}

function onTravel(read: () => void) {
  window.addEventListener("popstate", read);
  return () => window.removeEventListener("popstate", read);
}

/** What was typed, for every sample inside. It is in the address too, so it
    survives a reload and can be sent to someone. */
export function SampleText({ children }: { children: ReactNode }) {
  const address = useSyncExternalStore(onTravel, readAddress, () => "");
  // Ahead of the address while typing, until Back or Forward changes that.
  const [typed, setText] = useState<string>();
  useEffect(() => onTravel(() => setText(undefined)), []);

  return <Text value={{ text: typed ?? address, setText }}>{children}</Text>;
}

export function SampleField({ className }: { className?: string }) {
  const { text, setText } = use(Text);
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function write(next: string) {
    clearTimeout(timer.current);
    if (next === readAddress()) return;
    const { pathname } = window.location;
    window.history.replaceState(null, "", `${pathname}${toQuery(next)}`);
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <label htmlFor={id} className="shrink-0 text-sm font-semibold">
        Your text
      </label>
      <input
        id={id}
        value={text}
        maxLength={longest}
        placeholder="Harbour & Sons"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => write(next), pause);
        }}
        onBlur={(event) => write(event.target.value)}
        className={cn(inputClass, "w-full max-w-md min-w-0")}
      />
    </div>
  );
}

/** Takes what was typed along to the page of a font. */
export function FontLink({
  name,
  className,
  children,
}: {
  name: string;
  className?: string;
  children: ReactNode;
}) {
  const { text } = use(Text);
  return (
    <Link
      href={`/fonts/${name}${toQuery(text)}`}
      className={cn(focusRing, className)}
    >
      {children}
    </Link>
  );
}

/**
 * Text in one of the fonts. A stand-in of the same size shows until it comes
 * near the screen, so a long page doesn't download everything on it.
 */
export function Sample({
  font,
  weight,
  tracking,
  typed = false,
  onScreen = false,
  className,
  children,
}: {
  font: string;
  weight?: number;
  tracking?: string;
  /** Shows what was typed instead, if anything was. */
  typed?: boolean;
  /** Is in view when the page opens, so its font is asked for at once. */
  onScreen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { text } = use(Text);
  const element = useRef<HTMLSpanElement>(null);
  const [isNear, setIsNear] = useState(onScreen);
  const file = fontFiles[font];
  if (!file) throw new Error(`${font}: run npm run fonts first`);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(element.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={element}
      style={{
        fontFamily: isNear ? `${file.family}, ${file.standIn}` : file.standIn,
        fontWeight: weight,
        letterSpacing: tracking,
      }}
      className={cn("block wrap-anywhere [font-synthesis:none]", className)}
    >
      {typed && text.trim() ? text : children}
    </span>
  );
}
