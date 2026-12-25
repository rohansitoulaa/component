import type { PhotoName } from "./photos";

/*
 * The made-up pottery shop behind the shop demos. Every price is in whole
 * pence, so nothing is ever rounded. Only demos import this. It is never
 * installed.
 */

export type Pot = {
  id: string;
  name: string;
  /** Size, as it stands under the name. */
  detail: string;
  price: number;
  /** What goes in it. */
  uses: string[];
  /** Said instead of the button when there are none left. */
  soldOut?: string;
  photo: PhotoName;
  /** What the photo shows. */
  alt: string;
  /** The part of the photo to keep, as `object-position`. */
  focus: string;
};

export const pots: Pot[] = [
  {
    id: "breakfast-bowl",
    name: "Breakfast bowl",
    detail: "14 cm, holds 550 ml",
    price: 2600,
    uses: ["soup"],
    photo: "breakfast-bowl",
    alt: "White breakfast bowls, stacked and tipped",
    focus: "50% 55%",
  },
  {
    id: "small-bowl",
    name: "Small bowl",
    detail: "11 cm, holds 300 ml",
    price: 1800,
    uses: ["soup"],
    photo: "small-bowl",
    alt: "Two small speckled bowls, one tipped inside the other",
    focus: "50% 70%",
  },
  {
    id: "cup",
    name: "Cup",
    detail: "Holds 220 ml",
    price: 2200,
    uses: ["coffee", "tea"],
    photo: "cup",
    alt: "Three speckled cups without handles",
    focus: "66% 65%",
  },
  {
    id: "mug",
    name: "Mug",
    detail: "Holds 350 ml",
    price: 2800,
    uses: ["soup", "coffee", "tea"],
    photo: "mug",
    alt: "Two white mugs with a rust rim, one lying on the other",
    focus: "52% 50%",
  },
  {
    id: "pasta-bowl",
    name: "Pasta bowl",
    detail: "21 cm",
    price: 3200,
    uses: ["pasta"],
    photo: "pasta-bowl",
    alt: "Shallow speckled bowls, three stacked and one in front",
    focus: "50% 60%",
  },
  {
    id: "tall-bottle",
    name: "Tall bottle",
    detail: "27 cm",
    price: 6200,
    uses: ["flowers"],
    soldOut: "Sold out. Next firing 14 May.",
    photo: "bottle",
    alt: "A knobbly bottle with two speckled cups",
    focus: "62% 60%",
  },
  {
    id: "serving-bowl",
    name: "Serving bowl",
    detail: "28 cm",
    price: 6800,
    uses: ["pasta", "salad"],
    photo: "serving-bowl",
    alt: "One large ribbed white bowl",
    focus: "50% 60%",
  },
  {
    id: "dark-jug",
    name: "Dark jug",
    detail: "20 cm",
    price: 5800,
    uses: ["flowers"],
    photo: "dark-jug",
    alt: "Four dark brown jugs",
    focus: "47% 65%",
  },
  {
    id: "lidded-jar",
    name: "Lidded jar",
    detail: "Holds 500 ml",
    price: 4600,
    uses: ["salt"],
    photo: "jar",
    alt: "Two lidded jars, one lid leaning",
    focus: "50% 65%",
  },
  {
    id: "pourer",
    name: "Pourer",
    detail: "24 cm",
    price: 5400,
    uses: ["flowers"],
    photo: "pourer",
    alt: "Three tall white pourers with torn lips",
    focus: "52% 60%",
  },
];

/** The chips on the shop page. */
export const uses = [
  { value: "soup", label: "Soup" },
  { value: "pasta", label: "Pasta" },
  { value: "coffee", label: "Coffee" },
  { value: "tea", label: "Tea" },
  { value: "salad", label: "Salad" },
  { value: "flowers", label: "Flowers" },
];

export type CartLine = {
  id: string;
  name: string;
  detail?: string;
  /** For one, in pence. */
  price: number;
  quantity: number;
  photo: PhotoName;
  focus: string;
};

/** A row of the bag: this many of that pot. */
export function toCartLine(id: string, quantity: number): CartLine {
  const pot = pots.find((each) => each.id === id);
  if (!pot) throw new Error(`There is no pot called ${id}`);
  const { name, price, photo, focus } = pot;
  // In the bag the size is enough. What it holds helped to choose it.
  const size = /^\d+ cm/.exec(pot.detail)?.[0];
  return { id, name, detail: size, price, quantity, photo, focus };
}

/** The bag every demo has: six pots, £160.00. */
export const cart = [toCartLine("breakfast-bowl", 4), toCartLine("mug", 2)];

/** What the post costs, and from how much it is free. In pence. */
export const delivery = { price: 550, freeFrom: 7500 };

/** What a bag comes to, in whole pence. VAT is a fifth on top of the price, so
    a sixth of what is paid. */
export function getTotals(
  lines: readonly { price: number; quantity: number }[],
  { post, off = 0 }: { post?: number; off?: number } = {},
) {
  const goods = lines.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const isFree = goods - off >= delivery.freeFrom;
  const sent = post ?? (isFree ? 0 : delivery.price);
  const total = goods - off + sent;
  return { goods, post: sent, total, vat: Math.round(total / 6) };
}

/** The order every demo tells about. It is paid on a Tuesday. */
export const order = {
  number: "2417",
  name: "Nell Ambry",
  email: "nell@post.example",
  street: "14 Lower Lane",
  town: "Hathersby",
  postcode: "HB4 7QX",
  country: "GB",
};

/** What the van that comes the next morning costs, in pence. */
export const nextDay = 950;

/** The one code that works. */
export const code = { value: "SECONDS", off: 1600 };
