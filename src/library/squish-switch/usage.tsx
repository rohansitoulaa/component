import { SquishSwitch } from "./squish-switch";

export function SoundSetting() {
  return (
    <div className="flex items-center gap-4">
      <label htmlFor="sound">Sound</label>
      <SquishSwitch id="sound" name="sound" defaultChecked />
    </div>
  );
}
