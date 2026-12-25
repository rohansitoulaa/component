import Link from "next/link";
import { HeaderFloating } from "./header-floating";

export function LandingPage() {
  return (
    <>
      <HeaderFloating
        logo="Leftnote"
        sections={[
          { id: "night", label: "The night" },
          { id: "pricing", label: "Pricing" },
          { id: "help", label: "Help" },
        ]}
        action={{ label: "Start a free month", href: "/start" }}
        linkComponent={Link}
      />
      <main>
        <section id="night">...</section>
        <section id="pricing">...</section>
        <section id="help">...</section>
      </main>
    </>
  );
}
