import type { Site } from "../../lib/site-type";

/** A sentence in which the number of the business can be pressed. */
export function PhoneText({
  text,
  phone,
}: {
  text: string;
  phone: Site["phone"];
}) {
  if (!phone?.label) return text;
  const { label, href } = phone;
  const [before, ...after] = text.split(label);
  if (after.length === 0) return text;
  return (
    <>
      {before}
      <a
        href={href}
        className="rounded-sm font-semibold whitespace-nowrap tabular-nums underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {label}
      </a>
      {after.join(label)}
    </>
  );
}
