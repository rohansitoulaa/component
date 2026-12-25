import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { Avatar, AvatarGroup } from "./avatar";
import type meta from "./meta";

const gardener = photo("team-garden", 160);

export default function Demo({ size, shape }: DemoProps<typeof meta>) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 text-left">
      <div className="flex items-center gap-3">
        <Avatar
          aria-hidden
          size={size}
          shape={shape}
          name="Idris Haddad"
          src={gardener}
        />
        <div className="min-w-0">
          <p className="font-semibold">Idris Haddad</p>
          <p className="text-muted-foreground">Brings the salad</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Avatar aria-hidden size={size} shape={shape} name="Øyvind Bakke" />
        <div className="min-w-0">
          <p className="font-semibold">Øyvind Bakke</p>
          <p className="text-muted-foreground">Brings the long table</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <AvatarGroup
          size={size}
          people={[
            { name: "Idris Haddad", src: gardener },
            { name: "Øyvind Bakke" },
            { name: "Rosa Lindgren" },
            { name: "Emeka Obi" },
            { name: "Jo" },
            { name: "Nina Castellanos" },
            { name: "Per Dahl" },
            { name: "Wen Li" },
          ]}
        />
        <p className="text-muted-foreground">are coming on Sunday</p>
      </div>
    </div>
  );
}
