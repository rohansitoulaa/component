/* The gallery keeps room for a scrollbar on every page. Here it would make a
   375 pixel phone 360 wide, so in a frame there is none to see. */
export const frameStyles = `
html { scrollbar-gutter: auto; }
html[data-framed] { scrollbar-width: none; }
/* The button of the dev server, which the gallery already has. */
html[data-framed] nextjs-portal { display: none; }
`;

/**
 * Before the first paint, like the saved mode in the root layout. It reads the
 * address itself, so it can be in a layout: React warns about a script that it
 * makes again when a link leads to the next page.
 */
export const frameScript = `(()=>{const r=document.documentElement,m=new URLSearchParams(location.search).get("mode");if(parent!==window)r.dataset.framed="";if(m==="light"||m==="dark")r.dataset.mode=m})()`;
