import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { Avatar, AvatarGroup } from "./avatar";
import type meta from "./meta";

const face = photo("portrait", 160);

export default function Demo({ size, shape }: DemoProps<typeof meta>) {
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-6">
      <div className="flex items-center gap-3">
        <Avatar aria-hidden size={size} shape={shape} name="Lena" src={face} />
        <p className="font-semibold">Lena</p>
      </div>
      <div className="flex items-center gap-3">
        <Avatar aria-hidden size={size} shape={shape} name="Øyvind Bakke" />
        <p className="font-semibold">Øyvind Bakke</p>
      </div>
      <AvatarGroup
        size={size}
        people={[
          { name: "Lena", src: face },
          { name: "Øyvind Bakke" },
          { name: "Rosa Lindgren" },
          { name: "Emeka Obi" },
          { name: "Jo" },
          { name: "Nina Castellanos" },
          { name: "Per Dahl" },
          { name: "Wen Li" },
        ]}
      />
    </div>
  );
}
