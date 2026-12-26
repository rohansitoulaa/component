import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** The number under which a camera writes where it was. */
const position = 0x8825;

/** Whether one of the camera's notes in a photo says where it was taken. */
export function hasPosition(file: Buffer) {
  // Some programs write it out in words.
  if (file.includes("GPSLatitude")) return true;
  for (const [header, isLittle] of [
    ["II*\0", true],
    ["MM\0*", false],
  ] as const) {
    const read = (at: number, size: 2 | 4) =>
      isLittle ? file.readUIntLE(at, size) : file.readUIntBE(at, size);
    let start = file.indexOf(header, 0, "latin1");
    for (; start >= 0; start = file.indexOf(header, start + 1, "latin1")) {
      if (start + 8 > file.length) break;
      const list = start + read(start + 4, 4);
      if (list + 2 > file.length) continue;
      const count = read(list, 2);
      for (let entry = 0; entry < count; entry++) {
        const at = list + 2 + entry * 12;
        if (at + 12 > file.length) break;
        if (read(at, 2) === position) return true;
      }
    }
  }
  return false;
}

/** The photos in `public` that say where a house stands. Anybody can open the
    file itself, whatever the page makes of it. */
export function findPhotoPositions() {
  const folder = path.join(/* turbopackIgnore: true */ process.cwd(), "public");
  let files: string[];
  try {
    files = readdirSync(folder, { recursive: true }).map(String);
  } catch {
    return [];
  }
  return files
    .filter((file) => /\.(jpe?g|png|webp|avif|heic|tiff?)$/i.test(file))
    .filter((file) =>
      hasPosition(
        readFileSync(/* turbopackIgnore: true */ path.join(folder, file)),
      ),
    )
    .map((file) => `/${file.replaceAll("\\", "/")}`);
}
