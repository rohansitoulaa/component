import type { Mode } from "./mode";

/* The gallery keeps room for a scrollbar on every page. Here it would make a
   375 pixel phone 360 wide, so in a frame there is none to see. */
export const frameStyles = `
html { scrollbar-gutter: auto; }
html[data-framed] { scrollbar-width: none; }
/* The button of the dev server, which the gallery already has. */
html[data-framed] nextjs-portal { display: none; }
`;

/** Before the first paint, like the saved mode in the root layout. */
export function getFrameScript(mode?: Mode) {
  return `(()=>{const r=document.documentElement;if(parent!==window)r.dataset.framed="";${
    mode ? `r.dataset.mode="${mode}"` : ""
  }})()`;
}
