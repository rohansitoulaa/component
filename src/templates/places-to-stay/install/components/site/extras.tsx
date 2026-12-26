/** What can come on top of a price. Nobody has picked any of it. */
export function Extras({ title, lines }: { title: string; lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <div className="mt-4 text-base text-pretty text-muted-foreground">
      <p>{title}</p>
      <ul>
        {lines.map((line) => (
          <li key={line} className="text-foreground tabular-nums">
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
