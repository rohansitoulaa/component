import { Button } from "@/library/button/button";
import { Popover } from "./popover";

export function DeliveryNote({ days }: { days: number }) {
  return (
    <Popover
      trigger={<Button variant="ghost">When will it come?</Button>}
      title={`In about ${days} days`}
      align="start"
    >
      <p>Orders before noon leave the same day. We don’t send on Sundays.</p>
    </Popover>
  );
}
