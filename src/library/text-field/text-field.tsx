"use client";

import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-9 text-sm pointer-coarse:text-base",
  md: "h-11 text-base",
  lg: "h-13 text-lg",
};

/** The floating label needs room above the text. */
const floatingSizes = {
  sm: "h-12 pt-4 text-sm pointer-coarse:text-base",
  md: "h-14 pt-5 text-base",
  lg: "h-16 pt-6 text-lg",
};

const floatingLabels = {
  sm: "text-sm pointer-coarse:text-base",
  md: "text-base",
  lg: "text-lg",
};

export interface TextFieldProps extends Omit<ComponentProps<"input">, "size"> {
  /** What the field is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Where the label sits. A floating one rests in the field and moves up when it's needed. */
  labelPosition?: "above" | "floating";
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** A decorative icon before the text. */
  startIcon?: ReactNode;
  /** A decorative icon after the text. */
  endIcon?: ReactNode;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function TextField({
  label,
  labelPosition = "above",
  hint,
  error,
  startIcon,
  endIcon,
  size = "md",
  className,
  id,
  placeholder,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: TextFieldProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const box = useRef<HTMLDivElement>(null);
  const floating = labelPosition === "floating" && Boolean(label);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
    lastError.current = error;
  }, [error]);

  const labelText = (
    <>
      {label}
      {props.required && requiredMark && <span aria-hidden> *</span>}
    </>
  );

  return (
    <div className={cn("w-full text-left", className)}>
      {label && !floating && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {labelText}
        </label>
      )}
      <div ref={box} className="relative">
        <input
          {...props}
          id={inputId}
          // The floating label watches for the placeholder, so there is always one.
          placeholder={placeholder ?? (floating ? " " : undefined)}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
          className={cn(
            "peer block w-full min-w-0 rounded-lg border border-input bg-card px-3 text-card-foreground transition-colors duration-(--duration) ease-(--ease) placeholder:text-muted-foreground focus:border-foreground focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:not-focus:border-destructive motion-reduce:duration-150",
            // Browsers tint a field they filled in. This keeps the theme's colours.
            "autofill:shadow-[inset_0_0_0_100px_var(--card)] autofill:[-webkit-text-fill-color:var(--card-foreground)]",
            floating ? floatingSizes[size] : sizes[size],
            floating && "not-focus:placeholder:text-transparent",
            startIcon && "pl-10",
            endIcon && "pr-10",
          )}
        />
        {floating && (
          <label
            htmlFor={inputId}
            className={cn(
              "pointer-events-none absolute top-1/2 left-[13px] max-w-[calc(100%-1.625rem)] origin-left -translate-y-[1.35em] scale-75 truncate text-muted-foreground transition-[translate,scale] duration-(--duration) ease-(--ease) peer-disabled:opacity-50 peer-[:placeholder-shown:not(:focus):not(:autofill)]:-translate-y-1/2 peer-[:placeholder-shown:not(:focus):not(:autofill)]:scale-100 motion-reduce:transition-none",
              floatingLabels[size],
              startIcon && "left-[41px]",
            )}
          >
            {labelText}
          </label>
        )}
        {startIcon && <Icon className="left-3">{startIcon}</Icon>}
        {endIcon && <Icon className="right-3">{endIcon}</Icon>}
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {error ? (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        ) : (
          hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  );
}

function Icon({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground peer-disabled:opacity-50 [&_svg]:size-5",
        className,
      )}
    >
      {children}
    </span>
  );
}

function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-5px", "5px", "-3px", "2px", "0"] },
    { duration: 200, easing: "ease-out" },
  );
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
