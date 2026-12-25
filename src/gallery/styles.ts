export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Our own Segmented Control in the quieter colours of a toolbar. */
export const switchClass =
  "border border-border bg-card pointer-fine:[&_label]:min-h-8 [&_label>[aria-hidden]]:border-transparent [&_label>[aria-hidden]]:bg-secondary [&_label>[aria-hidden]]:shadow-none";

/** Text under 16px makes a phone or tablet zoom in, so only a mouse gets it. Inputs show focus with the border alone: gray to white, or to near-black. */
export const inputClass =
  "h-10 pointer-coarse:h-11 rounded-lg border border-input bg-card px-3 text-base text-card-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground md:pointer-fine:text-sm";
