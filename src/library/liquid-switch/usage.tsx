import { LiquidSwitch } from "./liquid-switch";

export function RainSetting() {
  return (
    <div className="flex items-center gap-4">
      <label htmlFor="rain">Rain sounds</label>
      <LiquidSwitch id="rain" name="rain" />
    </div>
  );
}
