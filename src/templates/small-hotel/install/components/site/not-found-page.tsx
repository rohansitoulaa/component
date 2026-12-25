import { HeroPhoto } from "@/library/hero-photo/hero-photo";
import { PhoneText } from "@/templates/shared/components/site/phone-text";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Hotel } from "../../lib/hotel-type";
import { SiteFrame, type Demo } from "./site-frame";

export function NotFoundPage({ hotel, demo }: { hotel: Hotel; demo?: Demo }) {
  const { phone, photos, copy } = hotel;
  const { title, text, home } = copy.notFound;

  return (
    <SiteFrame hotel={hotel} overPhoto demo={demo}>
      <HeroPhoto
        className="min-h-[max(38rem,75svh)] pt-28 md:pt-32 xl:pt-40"
        title={title}
        description={<PhoneText text={text} phone={phone} />}
        actions={[
          { label: home, href: to(hotel, "/") },
          { label: copy.nav.rooms, href: to(hotel, "/rooms") },
        ]}
        media={
          <SitePhoto
            first
            photo={photos.notFound}
            sizes="(min-width: 1024px) 100vw, 250vw"
          />
        }
        focus={photos.notFound.focus}
        narrowFocus={photos.notFound.focusPhone ?? photos.notFound.focus}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
