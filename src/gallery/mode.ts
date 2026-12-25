export type Mode = "light" | "dark";

export const defaultMode: Mode = "dark";

/** --background, which is also the colour of the header. */
const headerColors: Record<Mode, string> = {
  light: "#faf4e8",
  dark: "#0b1a1f",
};

/** Gives the bars of a phone's browser the colour of the header. */
export function showInBrowser(mode: Mode) {
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", headerColors[mode]);
}

/**
 * Runs before the first paint, so a saved choice never flashes the default. It
 * adds the meta tag itself, because React would add a second one when the
 * colour isn't the one from the server.
 */
export const restoreMode = `(()=>{const d=document,r=d.documentElement;try{const m=localStorage.getItem("mode");if(m==="light"||m==="dark")r.dataset.mode=m}catch{}const t=d.createElement("meta");t.name="theme-color";t.content=${JSON.stringify(headerColors)}[r.dataset.mode];d.head.append(t)})()`;
