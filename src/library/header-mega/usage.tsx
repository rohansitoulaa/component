"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { HeaderMega } from "./header-mega";

function Shot({ name }: { name: string }) {
  return <Image src={`/photos/${name}.jpg`} alt="" width={1200} height={900} />;
}

export function ShopHeader({ bagCount }: { bagCount: number }) {
  const router = useRouter();

  return (
    <HeaderMega
      logo="Dunnock"
      menus={[
        {
          label: "Shop",
          groups: [
            {
              label: "Soup and porridge",
              href: "/shop/soup",
              links: [
                {
                  label: "Breakfast bowl",
                  href: "/shop/breakfast-bowl",
                  detail: "£26",
                  image: <Shot name="breakfast-bowl" />,
                },
              ],
            },
            {
              label: "Pasta and stew",
              href: "/shop/pasta",
              links: [
                {
                  label: "Pasta bowl",
                  href: "/shop/pasta-bowl",
                  detail: "£32",
                  image: <Shot name="pasta-bowl" />,
                },
              ],
            },
          ],
          all: { label: "All ten pots", href: "/shop" },
        },
      ]}
      links={[{ label: "Journal", href: "/journal" }]}
      bagCount={bagCount}
      bagHref="/bag"
      action="/search"
      onSearch={(query) =>
        router.push(`/search?q=${encodeURIComponent(query)}`)
      }
    />
  );
}
