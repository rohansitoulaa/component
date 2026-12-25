/** Sets light or dark before the first paint, so the page never flashes in the other one. */
export function getModeScript(mode: "system" | "light" | "dark") {
  const isDark = mode === "system" ? "q.matches" : String(mode === "dark");
  return `(()=>{const r=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),s=()=>{const d=${isDark};r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"};s();q.addEventListener("change",s)})()`;
}
