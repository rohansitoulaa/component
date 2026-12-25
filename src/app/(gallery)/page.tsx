import { HomeGrid } from "@/gallery/component-grid";
import { toDay } from "@/registry/badge";
import { catalog } from "@/registry/catalog";

export default function HomePage() {
  return <HomeGrid entries={catalog} builtOn={toDay(new Date())} />;
}
