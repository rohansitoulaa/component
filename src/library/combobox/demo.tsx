import type { DemoProps } from "@/registry/define";
import { Combobox } from "./combobox";
import type meta from "./meta";

const jobs = [
  ["ash-lane", "4 Ash Lane", "Ridge tiles"],
  ["bakehouse", "The Old Bakehouse", "New slate roof"],
  ["beacon", "Beacon Cottage", "Chimney flashing"],
  ["chapel", "Chapel Row 12", "Gutters"],
  ["dairy", "Dairy Barn", "Skylights"],
  ["elm", "Elm House", "Leak over the stairs"],
  ["ferry", "Ferry Inn", "Flat roof"],
  ["glebe", "Glebe Farm", "Storm damage"],
  ["harbour", "Harbour Office", "Survey"],
  ["kiln", "Kiln Yard 3", "Insulation"],
  ["larch", "Larch Rise 27", "Ridge tiles"],
  ["mill", "Mill Cottage", "Moss and gutters"],
  ["orchard", "Orchard View", "New tiled roof"],
  ["parsonage", "The Parsonage", "Lead work"],
  ["quarry", "Quarry Road 8", "Dormer window"],
  ["school", "Village School", "Survey"],
  ["station", "Station House", "Slates after the storm"],
  ["tithe", "Tithe Barn", "New slate roof"],
  ["weaver", "Weaver’s Rest", "Chimney flashing"],
  ["wharf", "Wharf Street 41", "Flat roof"],
].map(([value, label, detail]) => ({ value, label, detail }));

export default function Demo({ multiple, ...props }: DemoProps<typeof meta>) {
  return (
    <Combobox
      {...props}
      // One and several start over, and don't share what was chosen.
      key={String(multiple)}
      multiple={multiple}
      label={multiple ? "Jobs for Tuesday" : "Job"}
      placeholder="Address or work"
      options={jobs}
      defaultValue={multiple ? ["beacon", "mill"] : ["beacon"]}
      className="max-w-sm"
    />
  );
}
