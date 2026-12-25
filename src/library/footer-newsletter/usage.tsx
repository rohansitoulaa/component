"use client";

import { FooterNewsletter } from "./footer-newsletter";

export function SiteFooter() {
  return (
    <FooterNewsletter
      title="Next week’s tides, every Sunday"
      letter="Low water is at four on Friday, so the boat goes early. Tom has too many courgettes. Room 5 is free on the 18th."
      letterDate="Sunday 6 June 2027"
      subscribeLabel="Send me Sunday’s"
      sentText="The next one leaves on Sunday at nine."
      onSubscribe={async (email) => {
        const response = await fetch("/api/letters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (response.status === 409) return "already";
        if (!response.ok) throw new Error("Not saved");
      }}
      links={[
        { label: "Rooms", href: "/rooms" },
        { label: "Dinner", href: "/dinner" },
      ]}
      address={
        <a href="mailto:desk@tidewaiter.example">desk@tidewaiter.example</a>
      }
    />
  );
}
