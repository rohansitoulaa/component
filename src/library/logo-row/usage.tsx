import { LogoRow } from "./logo-row";

export function Kitchens() {
  return (
    <LogoRow
      title="The same bowls, washed and back out twice a night."
      description="These kitchens eat off them, drop them and order more."
      items={[
        { name: "Marrow & Tine" },
        { name: "Bar Quillon", href: "https://quillon.example" },
        {
          name: "Kelp",
          logo: (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 22V13C7 13 5 10 5 6c4 0 6 2 6 5V2h2v13c0-3 2-5 6-5 0 4-2 7-6 7v5z" />
            </svg>
          ),
        },
      ]}
    />
  );
}
