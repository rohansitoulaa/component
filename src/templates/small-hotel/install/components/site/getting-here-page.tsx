import { HeroPhoto } from "@/library/hero-photo/hero-photo";
import { Questions } from "@/library/questions/questions";
import { Steps } from "@/library/steps/steps";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Hotel } from "../../lib/hotel-type";
import { SiteFrame, type Demo } from "./site-frame";

export function GettingHerePage({
  hotel,
  demo,
}: {
  hotel: Hotel;
  demo?: Demo;
}) {
  const { phone, photos, mapHref, copy } = hotel;
  const words = copy.gettingHere;

  return (
    <SiteFrame hotel={hotel} current="gettingHere" overPhoto demo={demo}>
      <HeroPhoto
        className="min-h-[max(38rem,75svh)] pt-28 md:pt-32 xl:pt-40"
        title={words.title}
        description={words.text}
        actions={[
          { label: words.openMap, href: mapHref },
          { label: copy.ring, href: phone.href },
        ]}
        media={
          <SitePhoto
            first
            photo={photos.gettingHere}
            sizes="(min-width: 1024px) 100vw, 250vw"
          />
        }
        focus={photos.gettingHere.focus}
        narrowFocus={photos.gettingHere.focusPhone ?? photos.gettingHere.focus}
        linkComponent={SiteLink}
      />
      <Steps
        marker="none"
        title={words.trainTitle}
        items={words.train}
        image={
          <SitePhoto
            photo={photos.train}
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        }
      />
      <Questions title={words.questionsTitle} items={words.questions} />
    </SiteFrame>
  );
}
