import { CallToAction } from "@/library/call-to-action/call-to-action";
import { Questions } from "@/library/questions/questions";
import { Steps } from "@/library/steps/steps";
import { Story } from "@/library/story/story";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { fill } from "../../lib/words";
import { SiteFrame } from "./site-frame";

export function ValleyPage({
  agency,
  houses,
}: {
  agency: Agency;
  /** How many there are. */
  houses: number;
}) {
  const { photos, copy } = agency;
  const { valley } = copy;
  return (
    <SiteFrame agency={agency} current="valley" hasBar>
      <Story
        headingLevel={1}
        title={valley.title}
        paragraphs={valley.paragraphs.map((text) => fill(text, { houses }))}
        lead
        image={
          <SitePhoto
            first
            photo={photos.valley}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        }
      />
      <Steps
        headingLevel={2}
        title={valley.busTitle}
        items={valley.bus}
        marker="time"
        tone="muted"
      />
      <Story
        headingLevel={2}
        title={valley.riverTitle}
        paragraphs={valley.river}
        imageSide="start"
        image={
          <SitePhoto
            photo={photos.river}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        }
      />
      <Questions
        headingLevel={2}
        title={valley.questionsTitle}
        items={valley.questions}
        firstOpen
        tone="muted"
      />
      <CallToAction
        title={copy.home.endTitle}
        description={copy.home.endText}
        action={{ label: copy.nav.houses, href: to(agency, "/") }}
        quietAction={{ label: copy.ring, href: agency.phone.href }}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
