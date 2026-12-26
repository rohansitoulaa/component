import Image from "next/image";
import { RoadList } from "./road-list";

export function Houses() {
  return (
    <RoadList
      title="Two take four of you"
      between={[{ at: 19, text: "The swimming place. Cold until July." }]}
      items={[
        {
          id: "schoolhouse",
          at: 17,
          name: "The Schoolhouse",
          href: "/places/the-schoolhouse",
          text: "Two classrooms, one stove.",
          detail: "Sleeps 6, 3 bedrooms. Dogs welcome",
          price: 490_00,
          priceDetail: "3 nights, 4 of you, everything in",
          image: (
            <Image
              src="/photos/schoolhouse.jpg"
              alt="Windows with white curtains in an old wooden wall"
              width={1200}
              height={750}
            />
          ),
        },
        {
          id: "tooth",
          at: 21,
          name: "Under the Tooth",
          href: "/places/under-the-tooth",
          text: "The sun is gone from the garden by five.",
          detail: "Sleeps 7, 4 bedrooms. Dogs welcome",
          price: 543_00,
          priceDetail: "3 nights, 4 of you, everything in",
        },
      ]}
    />
  );
}
