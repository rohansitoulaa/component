import type { Agency } from "../../lib/agency-type";
import { ButtonLink } from "./button-link";
import { PageSection } from "./page-section";

/** For whoever got to the end and hasn't decided. */
export function HomeEnd({
  agency: { copy, phone },
  other,
}: {
  agency: Agency;
  /** Where to go instead of ringing. */
  other: { label: string; href: string };
}) {
  return (
    <PageSection>
      <h2 className="max-w-[24ch] text-3xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
        {copy.home.endTitle}
      </h2>
      <p className="mt-3 max-w-[60ch] text-lg text-pretty text-muted-foreground">
        {copy.home.endText}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={phone.href} size="lg">
          {copy.ring}
        </ButtonLink>
        <ButtonLink href={other.href} size="lg" variant="outline">
          {other.label}
        </ButtonLink>
      </div>
    </PageSection>
  );
}
