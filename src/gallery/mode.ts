export type Mode = "light" | "dark";

export const defaultMode: Mode = "dark";

/** Runs before the first paint, so a saved choice never flashes the default. */
export const restoreMode = `try{const m=localStorage.getItem("mode");if(m==="light"||m==="dark")document.documentElement.dataset.mode=m}catch{}`;
