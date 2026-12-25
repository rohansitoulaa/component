import type { ReactNode } from "react";

/** A part of the page of a component or a font. */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Text in which `this` is code. */
export function WithCode({ children }: { children: string }) {
  return children.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-sm wrap-anywhere">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-pretty text-muted-foreground">
      {items.map((item) => (
        <li key={item}>
          <WithCode>{item}</WithCode>
        </li>
      ))}
    </ul>
  );
}
