import { Select } from "./select";

const rooms = [
  { value: "garden", label: "Garden room" },
  { value: "lake", label: "Lake view" },
  { value: "loft", label: "Loft with a skylight" },
];

export function RoomField() {
  return <Select name="room" label="Room" options={rooms} required />;
}
