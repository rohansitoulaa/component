import { ContactStrip } from "./contact-strip";

export function WhoIsOn({ now }: { now: string }) {
  return (
    <ContactStrip
      now={now}
      shifts={[
        { from: "21:00", to: "06:00", line: "Odile’s on until six. Ring her." },
        {
          from: "06:00",
          to: "14:00",
          line: "Marcus is on until two. Ring him.",
        },
      ]}
      fallback="Nobody’s on until nine tonight. Write, Odile reads it first."
      phone={{ label: "(503) 555-0188", href: "tel:+15035550188" }}
      email="hello@leftnote.example"
    />
  );
}
