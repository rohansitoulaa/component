import { Switch } from "./switch";

export function ReceiptSetting() {
  return (
    <div className="flex items-center gap-4">
      <label htmlFor="receipt">Email me the receipt</label>
      <Switch id="receipt" name="receipt" defaultChecked />
    </div>
  );
}
