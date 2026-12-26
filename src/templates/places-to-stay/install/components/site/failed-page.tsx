import { PhoneText } from "@/templates/shared/components/site/phone-text";
import type { Agency } from "../../lib/agency-type";
import { PageSection, PageTitle } from "./page-section";
import { SiteFrame, type MenuPage } from "./site-frame";

/** When the houses can't be read. The one with the keys still knows them. */
export function FailedPage({
  agency,
  current,
}: {
  agency: Agency;
  current?: MenuPage;
}) {
  const { failed } = agency.copy;
  return (
    <SiteFrame agency={agency} current={current}>
      <PageSection>
        <PageTitle className="max-w-[18ch]">{failed.title}</PageTitle>
        <p className="mt-6 max-w-[60ch] text-lg text-pretty md:text-xl">
          <PhoneText
            text={failed.text.replace("{phone}", agency.phone.label)}
            phone={agency.phone}
          />
        </p>
      </PageSection>
    </SiteFrame>
  );
}
