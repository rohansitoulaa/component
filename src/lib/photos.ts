/** Unsplash ids by the short names in docs/photos.md. Add one when a demo uses it. */
const ids = {
  "roofer-drill": "1635424824849-1b09bdcc55b1",
  "roof-rain": "1634853982486-c06f0e17940f",
  "roof-metal-hands": "1780445392484-5fb7d5610708",
  "boat-dusk": "1710330471652-5af5eb03996f",
  cove: "1787318776940-cfe72c0b40c9",
  "green-boat": "1780435787223-c51a495bad40",
  "room-lamp": "1639678349557-ffe5bed73ce7",
  "breakfast-table": "1540304453527-62f979142a17",
  "team-kitchen": "1577106263724-2c8e03bfe9cf",
  "team-garden": "1612376220559-b94c77c7bbc7",
  "team-boat": "1577096480292-65f319561a0f",
  "team-linen": "1594394490968-27be98131d4c",
  "breakfast-bowl": "1523367438061-01c055ce790c",
  "small-bowl": "1530006498959-b7884e829a04",
  cup: "1556205801-a0bf81cdc90d",
  mug: "1572003414077-38770ebec0a4",
  "cup-stack": "1580485978320-cc2bc7dcf569",
  "pasta-bowl": "1525973779373-015bdf68e579",
  "serving-bowl": "1519916478825-b1d7aef08f54",
  "bowl-family": "1523367310297-83064fc42a16",
  jar: "1523976714396-3ee195e3b3a1",
  pourer: "1523264067855-7b9941f18ca9",
  "dark-jug": "1523027737707-96c0e1fd54e4",
  bottle: "1525974160448-038dacadcc71",
  throwing: "1590605105526-5c08f63f89aa",
  drying: "1604095616439-216735abec0c",
  collapsed: "1604926247748-b0726e502253",
  "night-counter": "1657498023828-1e0181449d9f",
  "room-desk": "1779547011126-c646b7de93b5",
  "room-window": "1630888728969-5e43f55a7a18",
  "customs-house": "1579297206620-c410c4af42e4",
  "fish-oven": "1717465962264-517140fe69b1",
  "house-lights": "1544805200-b1f763a0d7c4",
  "house-porch": "1625602812206-5ec545ca1231",
  "house-valley": "1566071634551-224a639a1c7d",
};

export type PhotoName = keyof typeof ids;

/** The address of a photo for a demo, at most this many pixels wide. */
export function photo(name: PhotoName, width: number) {
  return `https://images.unsplash.com/photo-${ids[name]}?w=${width}&q=75&auto=format&fit=crop`;
}
