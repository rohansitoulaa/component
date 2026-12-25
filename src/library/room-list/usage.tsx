import Image from "next/image";
import { RoomList } from "./room-list";

export function Rooms() {
  return (
    <RoomList
      title="Three of the nine."
      action={{ label: "All nine, with prices", href: "/rooms" }}
      rooms={[
        {
          name: "Room 7",
          detail: "Under the eaves",
          line: "31 stairs, then a beam you’ll meet once.",
          price: 210,
          href: "/rooms/7",
          image: (
            <Image
              src="/photos/room-7.jpg"
              alt="A bed with blue cushions and a warm lamp"
              width={1200}
              height={1500}
            />
          ),
        },
        {
          name: "Room 2",
          detail: "With the desk",
          line: "The curtains are thick enough for noon.",
          price: 165,
          href: "/rooms/2",
        },
        {
          name: "Room 5",
          detail: "Over the garden",
          line: "Tom cuts the herbs under your window at quarter past seven.",
          price: 145,
          from: true,
          href: "/rooms/5",
        },
      ]}
    />
  );
}
