import { FooterWordmark } from "./footer-wordmark";

export function SiteFooter() {
  return (
    <FooterWordmark
      name="Thackle"
      fullName="Thackle Roofing"
      legal="Roofs around Marrow Creek. Tarps on the truck, day or night."
      details={[
        { label: "(541) 555-0142", href: "tel:+15415550142" },
        {
          label: "josie@thackle.example",
          href: "mailto:josie@thackle.example",
        },
        { label: "The yard, 14 Mill Road, Marrow Creek" },
      ]}
      links={[
        { label: "Repairs", href: "/repairs" },
        { label: "New roofs", href: "/new-roofs" },
        { label: "Prices", href: "/prices" },
      ]}
    />
  );
}
