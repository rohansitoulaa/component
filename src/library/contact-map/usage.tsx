"use client";

import { ContactMap } from "./contact-map";

export function WhereWeGo() {
  return (
    <ContactMap
      title="Where’s the roof?"
      map={<img src="/our-towns.svg" alt="A map of the towns we go to" />}
      yard={{ label: "The yard", x: 37.5, y: 63.3 }}
      places={[
        {
          name: "Tilden",
          x: 77,
          y: 38,
          road: "M150 190 C185 186 205 168 232 160 S282 146 308 114",
          line: "We’re in Tilden on Tuesdays. 25 minutes from the yard.",
        },
        {
          name: "Halfway",
          x: 15,
          y: 34,
          road: "M150 190 C128 176 112 168 98 146 S76 116 60 102",
          line: "We drive through Halfway every morning. Ten minutes.",
        },
      ]}
      details={{
        address: "14 Mill Road, Marrow Creek",
        phone: { label: "(541) 555-0142", href: "tel:+15415550142" },
        email: "josie@thackle.example",
        hours: "Monday to Friday, 7 to 5",
      }}
      onSend={async ({ town, name, phone, photo }) => {
        const body = new FormData();
        body.set("town", town ?? "somewhere else");
        body.set("name", name);
        body.set("phone", phone);
        if (photo) body.set("photo", photo);
        const response = await fetch("/api/call-me", { method: "POST", body });
        if (!response.ok) throw new Error("Not sent");
      }}
    />
  );
}
