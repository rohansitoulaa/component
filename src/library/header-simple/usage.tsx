import { HeaderSimple } from "./header-simple";

export function SiteHeader({ open }: { open: boolean }) {
  return (
    <HeaderSimple
      logo="Thackle Roofing"
      links={[
        { label: "Repairs", href: "/repairs", current: true },
        { label: "New roofs", href: "/new-roofs" },
        { label: "Prices", href: "/prices" },
        { label: "Towns", href: "/towns" },
      ]}
      phone={{ label: "(541) 555-0142", href: "tel:+15415550142" }}
      hoursLabel={open ? "Open until 5" : "Back at 7 tomorrow"}
    />
  );
}
