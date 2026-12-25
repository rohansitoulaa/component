import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import test from "node:test";
import { takeTurn } from "../../../scripts/turn.mjs";

const script = new URL("../../../scripts/turn.mjs", import.meta.url).href;

test("a second run waits, and knows for whom", async () => {
  const at = 23101;
  const release = await takeTurn("first", { at });
  const busy = [];
  let isMine = false;
  const second = takeTurn("second", {
    at,
    onBusy: (who) => busy.push(who),
  }).then((end) => {
    isMine = true;
    return end;
  });
  await new Promise((resolve) => setTimeout(resolve, 300));
  assert.deepEqual([busy, isMine], [["first"], false]);
  release();
  (await second)();
});

test("a run that was killed blocks nobody", async () => {
  const at = 23102;
  const child = spawn(process.execPath, [
    "--input-type=module",
    "-e",
    `import { takeTurn } from "${script}";
     await takeTurn("killed", { at: ${at} });
     process.stdout.write("ready");
     setInterval(() => {}, 1000);`,
  ]);
  await once(child.stdout, "data");
  const next = takeTurn("next", { at });
  await new Promise((resolve) => setTimeout(resolve, 200));
  child.kill("SIGKILL");
  (await next)();
});

test("it gives up on a run that hangs, and names it", async () => {
  const at = 23103;
  const release = await takeTurn("hangs", { at });
  await assert.rejects(takeTurn("next", { at, limit: 300 }), /hangs/);
  release();
});

test("another program on the port is an error, not a wait", async () => {
  const at = 23104;
  const other = createServer((socket) => socket.end("HTTP\n"));
  other.listen(at, "127.0.0.1");
  await once(other, "listening");
  await assert.rejects(takeTurn("next", { at }), /Another program/);
  other.close();
});
