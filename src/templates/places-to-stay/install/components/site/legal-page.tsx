import type { Agency, Legal } from "../../lib/agency-type";
import { PageSection, PageTitle } from "./page-section";
import { SiteFrame } from "./site-frame";

/** The imprint and the privacy page. */
export function LegalPage({
  agency,
  page: { title, parts },
}: {
  agency: Agency;
  page: Legal;
}) {
  return (
    <SiteFrame agency={agency}>
      <PageSection>
        <PageTitle>{title}</PageTitle>
        <div className="mt-10 max-w-[65ch] space-y-10">
          {parts.map((part) => (
            <section key={part.title}>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance">
                {part.title}
              </h2>
              {part.paragraphs.map((text) => (
                <p
                  key={text}
                  className="mt-3 text-base text-pretty wrap-anywhere md:text-lg"
                >
                  {text}
                </p>
              ))}
            </section>
          ))}
        </div>
      </PageSection>
    </SiteFrame>
  );
}
