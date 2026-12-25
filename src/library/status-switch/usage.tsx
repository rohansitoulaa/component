import { StatusSwitch } from "./status-switch";

export function OrdersSwitch({
  open,
  save,
}: {
  open: boolean;
  save: (open: boolean) => Promise<void>;
}) {
  return (
    <StatusSwitch
      label="Online orders"
      checked={open}
      onCheckedChange={save}
      detail={!open && "Customers can look at the menu but not order."}
    />
  );
}
