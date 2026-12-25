import Image from "next/image";
import { HeroHeadline } from "./hero-headline";

export function HomeHero() {
  return (
    <HeroHeadline
      title="The rain found a way in. We’ll find it."
      description="Josie Thackle and her crew fix and replace roofs around Marrow Creek. Send a photo of the ceiling and she’ll call you back the same day."
      actions={[
        { label: "Call (541) 555-0142", href: "tel:+15415550142" },
        { label: "Send a photo", href: "/send-a-photo" },
      ]}
      image={
        <Image
          src="/photos/crew-on-the-roof.jpg"
          alt="A roofer kneeling on a shingle roof under a clear sky"
          width={2400}
          height={1600}
          loading="eager"
          fetchPriority="high"
          className="object-[40%_60%] md:object-[50%_42%]"
        />
      }
    />
  );
}
