import { Accordion } from "./accordion";

type Shipment = { id: string; day: string; contents: string[] };

export function Shipments({ shipments }: { shipments: Shipment[] }) {
  return (
    <Accordion
      multiple
      look="box"
      headingLevel={3}
      defaultOpen={shipments.slice(0, 1).map(({ id }) => id)}
      items={shipments.map(({ id, day, contents }) => ({
        value: id,
        title: `Sent on ${day}`,
        content: (
          <ul>
            {contents.map((thing) => (
              <li key={thing}>{thing}</li>
            ))}
          </ul>
        ),
      }))}
    />
  );
}
