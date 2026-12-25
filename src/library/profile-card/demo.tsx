import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import portrait from "./portrait.svg";
import { ProfileCard } from "./profile-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <ProfileCard
      {...props}
      className="max-w-lg"
      photo={<Image loading="eager" src={portrait} alt="" />}
      name="Inaya Moreau"
      jobTitle="Ceramic artist in Marseille"
      stats={[
        { label: "Pieces", value: 136 },
        { label: "Shows", value: 7 },
      ]}
    />
  );
}
