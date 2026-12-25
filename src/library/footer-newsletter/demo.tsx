"use client";

import Image from "next/image";
import { photo as getPhoto } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { FooterNewsletter } from "./footer-newsletter";
import type meta from "./meta";

export default function Demo({
  letter,
  photo,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <FooterNewsletter
      {...props}
      className="w-full"
      title="Next week’s tides, every Sunday"
      letter={
        letter &&
        "The boat goes early on Friday. Tom has too many courgettes. Room 5 is free on the 18th."
      }
      letterDate="Sunday 6 June 2027"
      letterFrom="Tidewaiter"
      letterFacts={{
        label: "Low water",
        items: [
          { label: "Fri", value: "16:17" },
          { label: "Sat", value: "17:06" },
          { label: "Sun", value: "17:55" },
        ],
      }}
      letterSign="Maud, at the desk"
      subscribeLabel="Send me Sunday’s"
      sentText="The next one leaves on Sunday at nine."
      noScript="This needs JavaScript. Write to desk@tidewaiter.example and we’ll put you on the list."
      onSubscribe={async (email) => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        if (email.startsWith("tom@")) return "already";
      }}
      links={[
        { label: "Rooms", href: "/rooms" },
        { label: "Dinner", href: "/dinner" },
        { label: "Tides", href: "/tides" },
        { label: "Getting here", href: "/getting-here" },
      ]}
      address={
        <>
          Tidewaiter, The Old Customs House, Saltreath
          <br />
          <a href="tel:+441632960117">01632 960117</a>
          <br />
          <a href="mailto:desk@tidewaiter.example">desk@tidewaiter.example</a>
        </>
      }
      image={
        photo && (
          <Image
            src={getPhoto("green-boat", 1800)}
            alt="A green boat resting on the mud at low tide, others behind it"
            fill
            sizes="(min-width: 1024px) 1px, 100vw"
            className="object-[50%_50%]"
          />
        )
      }
    />
  );
}
