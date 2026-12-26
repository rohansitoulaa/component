import { SideBySide } from "./side-by-side";

export function Shortlist() {
  return (
    <SideBySide
      title="Which one?"
      items={[
        { id: "smithy", name: "The Smithy", href: "/places/the-smithy" },
        { id: "last-stop", name: "Last Stop", href: "/places/last-stop" },
      ]}
      rows={[
        { label: "All of it", values: ["€367", "€411"], strong: true },
        { label: "Up the road", values: ["6 min", "34 min"] },
        { label: "Dogs", values: ["Two at most", "Two at most"] },
      ]}
    />
  );
}
