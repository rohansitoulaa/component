import { Button } from "@/library/button/button";
import { Checkbox } from "@/library/checkbox/checkbox";
import type { DemoProps } from "@/registry/define";
import { Drawer } from "./drawer";
import type meta from "./meta";

const bag = [
  { name: "Rain jacket", done: true },
  { name: "Two pairs of socks", done: true },
  { name: "Flask of tea" },
  { name: "Sandwiches for four" },
  { name: "Paper map, the phone gives up at the pass" },
  { name: "Plasters" },
  { name: "Dog lead" },
  { name: "Something for the dog too" },
  { name: "Head torch" },
  { name: "Coins for the parking meter" },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Drawer
      {...props}
      trigger={<Button>Open the packing list</Button>}
      title="Saturday’s walk"
      footer={
        <Button data-close className="h-11 w-full">
          Done packing
        </Button>
      }
    >
      <p className="mb-3 text-muted-foreground">
        We leave from Asha’s at 7:40.
      </p>
      <ul className="flex flex-col gap-1">
        {bag.map(({ name, done }) => (
          <li key={name}>
            <Checkbox label={name} defaultChecked={done} />
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
