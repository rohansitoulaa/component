import { PriceList } from "@/library/price-list/price-list";
import { Story } from "@/library/story/story";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Hotel, MealPrice } from "../../lib/hotel-type";
import { DeskStrip } from "./desk-strip";
import { SiteFrame, type Demo } from "./site-frame";

const toItem = ({ name, text, amount }: MealPrice) => ({
  name,
  text,
  price: amount,
});

const sizes = "(min-width: 768px) 40vw, 100vw";

export function KitchenPage({ hotel, demo }: { hotel: Hotel; demo?: Demo }) {
  const { dinner, breakfast, currency, locale, copy } = hotel;
  const words = copy.kitchen;
  const example = dinner && words.example.replace("{day}", dinner.example.day);

  return (
    <SiteFrame hotel={hotel} current="kitchen" demo={demo}>
      {dinner && (
        <Story
          headingLevel={1}
          title={dinner.title}
          paragraphs={[...dinner.paragraphs, example]}
          image={<SitePhoto first photo={dinner.photo} sizes={sizes} />}
          list={dinner.example.courses}
          listLabel={dinner.example.day}
        />
      )}
      <Story
        headingLevel={dinner ? 2 : 1}
        title={breakfast.title}
        paragraphs={breakfast.paragraphs}
        image={
          <SitePhoto first={!dinner} photo={breakfast.photo} sizes={sizes} />
        }
        imageSide={dinner ? "start" : "end"}
      />
      <PriceList
        title={words.pricesTitle}
        currency={currency}
        locale={locale}
        emptyPrice={words.included}
        groups={[
          ...(dinner
            ? [{ title: words.dinnerPrices, items: dinner.prices.map(toItem) }]
            : []),
          {
            title: words.breakfastPrices,
            items: breakfast.prices.map(toItem),
          },
        ]}
      />
      <DeskStrip hotel={hotel} />
    </SiteFrame>
  );
}
