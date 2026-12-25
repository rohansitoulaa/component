export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Text under 16px makes a phone or tablet zoom in, so only a mouse gets it. Inputs show focus with the border alone: gray to white, or to near-black. */
export const inputClass =
  "h-10 pointer-coarse:h-11 rounded-lg border border-input bg-card px-3 text-base text-card-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground md:pointer-fine:text-sm";
