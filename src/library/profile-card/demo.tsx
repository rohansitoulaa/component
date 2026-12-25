import Image from "next/image";
import portrait from "./portrait.svg";
import { ProfileCard } from "./profile-card";

export default function Demo() {
  return (
    <ProfileCard
      className="max-w-lg"
      photo={<Image loading="eager" src={portrait} alt="" />}
      name="Inaya Moreau"
      jobTitle="Ceramic artist in Marseille"
      followers={2489}
      stats={[
        { label: "Pieces", value: 136 },
        { label: "Shows", value: 7 },
      ]}
    />
  );
}
