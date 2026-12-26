"use client";

import type { ComponentProps } from "react";
import { getButtonClass } from "@/library/button/button";
import { SiteLink } from "@/templates/shared/components/site/site-link";

type Look = Pick<
  NonNullable<Parameters<typeof getButtonClass>[0]>,
  "variant" | "size"
>;

/** A link that looks like a button. Pages on the server can't ask for the
    button's classes themselves. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: Omit<ComponentProps<typeof SiteLink>, "className"> &
  Look & { className?: string }) {
  return (
    <SiteLink
      {...props}
      className={getButtonClass({ variant, size, className })}
    />
  );
}
