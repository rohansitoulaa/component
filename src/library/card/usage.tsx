import Image from "next/image";
import { Card } from "./card";

export function SwimCard() {
  return (
    <Card
      lift
      image={
        <Image
          src="/photos/harbour.jpg"
          alt="Swimmers beside a wooden pier"
          width={960}
          height={540}
        />
      }
      title="Saturday harbour swim"
      description="7:30 at the old pier, 800 metres"
      footer={<a href="/swims/harbour">Join the swim</a>}
    >
      Bring a bright cap. There is hot tea on the slipway after.
    </Card>
  );
}
