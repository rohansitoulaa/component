import Image from "next/image";
import { ProfileCard } from "./profile-card";

type ArtistProps = {
  followersWithoutMe: number;
  followedByMe: boolean;
  save: (following: boolean) => void;
};

export function Artist({
  followersWithoutMe,
  followedByMe,
  save,
}: ArtistProps) {
  return (
    <ProfileCard
      photo={<Image src="/people/inaya.jpg" alt="" width={480} height={480} />}
      name="Inaya Moreau"
      jobTitle="Ceramic artist in Marseille"
      followers={followersWithoutMe}
      stats={[{ label: "Pieces", value: 136 }]}
      defaultFollowing={followedByMe}
      onFollowingChange={save}
    />
  );
}
