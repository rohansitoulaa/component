import "server-only";
import { getDataVersion } from "./data";

/* Shared by the addresses under /r/icons. */

type Problem = { field: string; message: string };

export function badRequest(problems: Problem[]) {
  return Response.json(
    {
      error: {
        code: "bad_request",
        message: problems.map(({ message }) => message).join(" "),
        details: problems,
      },
    },
    { status: 400 },
  );
}

export function notFound(message: string) {
  return Response.json(
    { error: { code: "not_found", message } },
    { status: 404 },
  );
}

/** For what stays the same until the site is deployed again. */
export const untilDeploy = {
  "Cache-Control":
    "public, max-age=300, s-maxage=86400, stale-while-revalidate=86400",
};

/**
 * The address holds the version of the data, so the answer can be kept for
 * good. A page that was open during a deploy asks with an old version. It gets
 * today's data, but that must not be kept under the old address.
 */
export function forVersion(version: string) {
  return {
    "Cache-Control":
      version === getDataVersion()
        ? "public, max-age=31536000, immutable"
        : "no-store",
  };
}
