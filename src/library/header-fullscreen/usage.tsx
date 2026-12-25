import Link from "next/link";
import { HeaderFullscreen } from "./header-fullscreen";

export function HotelPage() {
  return (
    <div className="relative">
      <HeaderFullscreen
        logo="Tidewaiter"
        action={{ label: "Book", href: "/book" }}
        links={[
          {
            label: "Rooms",
            href: "/rooms",
            image: <img src="/rooms.jpg" alt="" />,
          },
          {
            label: "Kitchen",
            href: "/kitchen",
            image: <img src="/kitchen.jpg" alt="" />,
          },
          {
            label: "Getting here",
            href: "/getting-here",
            image: <img src="/cove.jpg" alt="" />,
          },
        ]}
        footnote="Low water today, 16:17. The mud walk is open from three until six."
        linkComponent={Link}
      />
      <main>...</main>
    </div>
  );
}
