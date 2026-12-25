import Image from "next/image";
import { ArticleList } from "./article-list";

export function Journal() {
  return (
    <ArticleList
      title="From the workshop"
      articles={[
        {
          title: "Why the freckles never match",
          summary:
            "The iron in the clay comes up through the glaze wherever it likes.",
          href: "/journal/freckles",
          date: "2027-04-12",
          minutes: 4,
          image: (
            <Image
              src="/photos/two-cups.jpg"
              alt="Two speckled cups stacked at an angle"
              width={1600}
              height={1200}
            />
          ),
        },
        {
          title: "A pot that fell over",
          href: "/journal/fell-over",
          minutes: 2,
        },
        {
          title: "What the thumb is doing",
          href: "/journal/thumb",
          minutes: 8,
        },
      ]}
    />
  );
}
