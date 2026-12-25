import { FooterColumns } from "./footer-columns";

export function SiteFooter() {
  return (
    <FooterColumns
      logo="Dunnock"
      address={
        <>
          <p>Unit 4, Lower Kiln Lane, Hathersby</p>
          <p>
            <a href="mailto:hello@dunnock.example">hello@dunnock.example</a>
          </p>
        </>
      }
      groups={[
        {
          title: "Before you buy",
          links: [
            { label: "Sizes", href: "/sizes" },
            { label: "Gift cards", href: "/gift-cards" },
          ],
        },
        {
          title: "While you wait",
          links: [
            {
              label: "Track a parcel",
              href: "https://post.example/track",
              external: true,
            },
            { label: "Delivery", href: "/delivery" },
          ],
        },
        {
          title: "If it breaks",
          links: [
            { label: "Get a new one", href: "/broken" },
            { label: "Mending with gold", href: "/journal/gold" },
          ],
        },
      ]}
      legal={[
        { label: "© 2027 Dunnock" },
        { label: "Privacy", href: "/privacy" },
        { label: "Prices in pounds, VAT in." },
      ]}
    />
  );
}
