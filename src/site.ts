/** The name of this site. The registry is named after it. */
export const siteName = "Magpie";

/** Set by the services that build and host sites. */
const isHosted = [
  "VERCEL",
  "NETLIFY",
  "CF_PAGES",
  "RENDER",
  "RAILWAY_ENVIRONMENT_NAME",
].some((name) => process.env[name]);

function getSiteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (url) return url;
  // Without it, every install command would point at localhost.
  if (isHosted) {
    throw new Error("Set NEXT_PUBLIC_SITE_URL to the address of this site");
  }
  return "http://localhost:3100";
}

/** Where the registry is served from, without a slash at the end. */
export const siteUrl = getSiteUrl();

/** The name projects use to refer to this registry: `@magpie/button`. */
export const registryName = siteName.toLowerCase();
