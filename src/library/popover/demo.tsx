import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Popover } from "./popover";

const guests = [
  { name: "Asha", brings: "the big pan" },
  { name: "Tom and Priya", brings: "bread" },
  { name: "Mikkel", brings: "nothing, he’s cooking" },
  { name: "Lena", brings: "her sister" },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Popover
      {...props}
      trigger={<Button variant="outline">6 for dinner</Button>}
      title="Friday, half past seven"
    >
      <ul className="flex flex-col gap-1.5">
        {guests.map(({ name, brings }) => (
          <li key={name} className="flex justify-between gap-6">
            <span>{name}</span>
            <span className="text-right text-muted-foreground">{brings}</span>
          </li>
        ))}
      </ul>
    </Popover>
  );
}
