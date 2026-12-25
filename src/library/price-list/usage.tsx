import { PriceList } from "./price-list";

export function Prices() {
  return (
    <PriceList
      title="What it costs, before the ladder goes up"
      groups={[
        {
          title: "Something’s wrong",
          items: [
            {
              name: "Wind damage",
              text: "Missing or lifted shingles, matched as closely as we can.",
              price: 450,
              from: true,
              detail: "Same week",
              href: "/repairs/wind",
            },
            { name: "A tarp tonight", price: 240, detail: "Same day" },
          ],
        },
        {
          title: "A new roof",
          note: "For a house of about 1,600 square feet.",
          items: [
            { name: "Asphalt", price: 9800, from: true, detail: "Two days" },
            { name: "Slate" },
          ],
        },
      ]}
    />
  );
}
