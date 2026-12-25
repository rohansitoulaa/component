"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ContactMap } from "@/library/contact-map/contact-map";
import type { Business, Copy } from "../../lib/business-type";
import type { RequestAnswer } from "@/templates/shared/lib/post-form";
import {
  formatPhone,
  getRingBack,
  type Clock,
} from "@/templates/shared/lib/site";
import { trapField } from "@/templates/shared/lib/trap";

/** Wide enough to see a stain, and small enough to send. */
const photoWidth = 1600;
/** A form for the server may be 1 MB in all. */
const maxPhotoSize = 900_000;

/** A phone's photo has up to 12 MB, so it is drawn again, smaller. */
async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, photoWidth / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas
    .getContext("2d")
    ?.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  for (const quality of [0.8, 0.6, 0.4]) {
    const small = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (small && small.size <= maxPhotoSize) return small;
  }
  throw new Error("The photo is still too large");
}

export function RequestForm({
  words,
  subjects,
  owner,
  clock,
  saysWhen,
  area,
  map,
  phone,
  email,
  address,
  hoursLabel,
  privacyHref,
  onSend,
  action,
}: {
  words: Copy["contact"];
  /** What a link to the form can be about. */
  subjects: { slug: string; about: string }[];
  owner: string;
  clock: Clock;
  /** Whether the answer says when somebody rings back. */
  saysWhen: boolean;
  area: Pick<Business["area"], "yard" | "places">;
  map: ReactNode;
  phone: Business["phone"];
  email: string;
  address: Business["address"];
  hoursLabel: string;
  privacyHref?: string;
  onSend: (form: FormData) => Promise<RequestAnswer>;
  /** Takes the form where scripts are off, or not there yet. */
  action?: string;
}) {
  /** From the moment it was sent, because the hour goes on. */
  const [answer, setAnswer] = useState({ ringBack: "", lostPhoto: false });

  const box = useRef<HTMLDivElement>(null);
  /** What the link that led here asked for. The page itself is the same file for all. */
  const [asked, setAsked] = useState<{ about?: string; photoFirst?: boolean }>(
    {},
  );
  const about = subjects.find(({ slug }) => slug === asked.about)?.about;

  useLayoutEffect(() => {
    // Somebody was faster than the scripts, so nothing moves under their hands.
    const isUsed =
      box.current?.contains(document.activeElement) ||
      !!box.current?.querySelector<HTMLInputElement>("[type=file]")?.files
        ?.length;
    setAsked({
      about: new URLSearchParams(location.search).get("about") ?? undefined,
      photoFirst: location.hash === "#photo" && !isUsed,
    });
  }, []);

  return (
    <div ref={box} id="request" className="lg:scroll-mt-16">
      <ContactMap
        id="photo"
        className="lg:scroll-mt-16"
        about={about}
        photoFirst={asked.photoFirst}
        headingLevel={1}
        title={words.title}
        yard={area.yard}
        places={area.places}
        map={map}
        details={{
          address: (
            <>
              {address.street}
              <br />
              {address.town}
            </>
          ),
          phone,
          email,
          hours: hoursLabel,
        }}
        maxPhotoSize={25_000_000}
        trap={trapField}
        action={action}
        note={
          <>
            {words.privacy}
            {privacyHref && (
              <>
                {" "}
                <a
                  href={privacyHref}
                  className="rounded-sm text-foreground underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Privacy
                </a>
              </>
            )}
          </>
        }
        onSend={async ({ town, name, phone, photo, trapped }) => {
          const form = new FormData();
          form.set("town", town ?? "elsewhere");
          form.set("name", name);
          form.set("phone", phone);
          if (about && asked.about) form.set("about", asked.about);
          if (trapped) form.set(trapField, trapped);
          const small = photo && (await shrink(photo).catch(() => undefined));
          if (small) form.set("photo", small, "photo.jpg");
          const { sent } = await onSend(form);
          if (!sent) throw new Error("Not sent");
          setAnswer({
            ringBack: saysWhen
              ? ` ${getRingBack(clock, clock.now ? new Date(clock.now) : new Date())}`
              : "",
            lostPhoto: !!photo && !small,
          });
        }}
        text={{
          elsewhereLine: words.elsewhere,
          needsName: `Who should ${owner} ask for?`,
          needsPhone: `${owner} needs a number to ring.`,
          photo: words.photoLabel,
          send: words.send,
          sent: (number) =>
            `${owner} will ring ${formatPhone(phone, number)}${answer.ringBack}.${
              answer.lostPhoto
                ? " The photo didn’t make it, but your number did."
                : ""
            }`,
          failed: `That didn’t send. Ring ${phone.label} instead, your number is still here.`,
        }}
      />
    </div>
  );
}
