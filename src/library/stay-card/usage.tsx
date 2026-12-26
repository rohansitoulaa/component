import Image from "next/image";
import { StayCard } from "./stay-card";

type CabinProps = {
  /** From the server, with cleaning and tax. */
  total: number;
  savedByMe: boolean;
  save: (saved: boolean) => void;
};

export function Cabin({ total, savedByMe, save }: CabinProps) {
  return (
    <StayCard
      name="Kettle Creek Cabin"
      href="/stays/kettle-creek"
      photos={[
        <Image
          key="deck"
          src="/stays/deck.jpg"
          alt="Black cabin with a lit deck"
          fill
          sizes="20rem"
        />,
        <Image
          key="stove"
          src="/stays/stove.jpg"
          alt="Wood stove beside an open door"
          fill
          sizes="20rem"
        />,
      ]}
      place="Woodstock, New York"
      details="Sleeps 4, with a stove and a fire pit"
      total={total}
      nights={3}
      defaultSaved={savedByMe}
      onSavedChange={save}
    />
  );
}
