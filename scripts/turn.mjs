import { connect, createServer } from "node:net";

/** Every run holds this port. The system frees it when a run ends or dies, so
    unlike a lock file it is never left behind. */
const port = 23100;
const hello = "Magpie pictures: ";

/** Holds the port and tells whoever asks who has it. Null when it is taken. */
function hold(who, at) {
  return new Promise((resolve, reject) => {
    const waiting = new Set();
    const server = createServer((socket) => {
      waiting.add(socket);
      socket.on("error", () => {});
      socket.on("close", () => waiting.delete(socket));
      socket.write(`${hello}${who}\n`);
    });
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") resolve(null);
      else reject(error);
    });
    server.listen({ port: at, host: "127.0.0.1", exclusive: true }, () => {
      // It doesn't keep a finished run alive.
      server.unref();
      resolve(() => {
        server.close();
        for (const socket of waiting) socket.destroy();
      });
    });
  });
}

/** Stays connected until the run that has the port is over. */
function waitForEnd(at, limit, onBusy) {
  return new Promise((resolve, reject) => {
    const socket = connect({ port: at, host: "127.0.0.1" });
    let said = "";
    const timer = setTimeout(() => {
      const who = said.startsWith(hello)
        ? `Still busy: ${said.slice(hello.length).trim()}. Try again later, or stop that one.`
        : `Another program uses port ${at}.`;
      reject(new Error(who));
      socket.destroy();
    }, limit);
    socket.setEncoding("utf8");
    socket.on("data", (text) => {
      const isFirst = !said.includes("\n");
      said += text;
      if (isFirst && said.includes("\n") && said.startsWith(hello)) {
        onBusy(said.slice(hello.length).trim());
      }
    });
    // It ended, perhaps just before this could connect.
    socket.on("error", () => {});
    socket.on("close", () => {
      clearTimeout(timer);
      if (said && !said.startsWith(hello)) {
        reject(new Error(`Another program uses port ${at}.`));
      } else resolve();
    });
  });
}

/**
 * One run at a time. Waits for the one that is busy, for `limit` milliseconds
 * at most, and gives back what ends the turn.
 */
export async function takeTurn(
  who,
  { at = port, limit = 10 * 60_000, onBusy = () => {} } = {},
) {
  const end = performance.now() + limit;
  for (;;) {
    const release = await hold(who, at);
    if (release) return release;
    const left = end - performance.now();
    if (left <= 0) throw new Error(`Port ${at} stays busy.`);
    await waitForEnd(at, left, onBusy);
    // Another program could hang up at once, again and again.
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
