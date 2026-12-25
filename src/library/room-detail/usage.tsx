import Image from "next/image";
import { RoomDetail } from "./room-detail";

export function RoomFive() {
  return (
    <RoomDetail
      title="Room 5 looks into the garden."
      price={145}
      priceUnit="a night, breakfast in"
      paragraphs={[
        "Tom is down there at quarter past seven, cutting herbs. Leave the window open and you’ll know which ones.",
      ]}
      facts={[
        { name: "Bed", text: "140 wide" },
        { name: "Stairs", text: "14, with a rail" },
      ]}
      action={{ label: "Ask for Room 5", href: "/book?room=5" }}
      photosLabel="Photos of Room 5"
      photos={[
        <Image
          key="bed"
          src="/photos/room-5.jpg"
          alt="An unmade bed beside a tall window full of green"
          width={1600}
          height={2000}
          loading="eager"
          fetchPriority="high"
        />,
        <Image
          key="bath"
          src="/photos/room-5-bath.jpg"
          alt="A white bath at a window"
          width={1600}
          height={2000}
        />,
      ]}
    />
  );
}
