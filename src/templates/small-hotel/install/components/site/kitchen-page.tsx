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
    <SiteFrame hotel={hotel} current="kitchen" letter demo={demo}>
      {dinner && (
        <Story
          headingLevel={1}
          title={dinner.title}
          paragraphs={[...dinner.paragraphs, example]}
          image={<SitePhoto first photo={dinner.photo} sizes={sizes} />}
          // The dish first, and when it came quietly under it.
          list={dinner.example.courses.map(({ name, text }) => ({
            name: text,
            text: name,
          }))}
          listLabel={dinner.example.day}
        />
      )}
      <Story
        // Wide and low, after the tall one of dinner.
        className={
          dinner &&
          "lg:[&>div>*]:col-span-6 lg:[&>div>*]:col-start-7 lg:[&>div>div:has(>img)]:col-start-1 lg:[&>div>div:has(>img)]:aspect-3/2"
        }
        headingLevel={dinner ? 2 : 1}
        title={breakfast.title}
        paragraphs={breakfast.paragraphs}
        image={
          <SitePhoto
            first={!dinner}
            photo={breakfast.photo}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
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
