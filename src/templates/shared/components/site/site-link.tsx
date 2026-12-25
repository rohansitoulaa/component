"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Next's `Link`, for the sections. A page on the server can hand over this
 * one, but not `Link` itself.
 */
export function SiteLink({ href, ...props }: ComponentProps<typeof Link>) {
  if (typeof href === "string" && !href.startsWith("/")) {
    return <a {...props} href={href} />;
  }
  return <Link {...props} href={href} />;
}
