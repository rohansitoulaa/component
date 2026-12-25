import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));

function findChrome() {
  const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA } = process.env;
  const windows = ["Google", "Chrome", "Application", "chrome.exe"];
  const file = [
    CHROME_PATH,
    PROGRAMFILES && path.join(PROGRAMFILES, ...windows),
    LOCALAPPDATA && path.join(LOCALAPPDATA, ...windows),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((place) => place && existsSync(place));
  if (!file) throw new Error("Chrome not found. Set CHROME_PATH to its file.");
  return file;
}

/** Chrome without a window, and a function that sends it commands. */
export async function openChrome() {
  const profile = await mkdtemp(path.join(tmpdir(), "previews-"));
  const chrome = spawn(
    findChrome(),
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
      "--no-first-run",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const gone = new Promise((resolve) => chrome.once("exit", resolve));

  // Chrome writes where it listens to this file.
  const portFile = path.join(profile, "DevToolsActivePort");
  let address = [];
  for (let tries = 0; address.length < 2; tries++) {
    if (tries === 150) throw new Error("Chrome doesn't start");
    await wait(100);
    const text = await readFile(portFile, "utf8").catch(() => "");
    address = text.trim().split("\n");
  }
  const socket = new WebSocket(
    `ws://127.0.0.1:${address[0].trim()}${address[1].trim()}`,
  );
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Can't connect to Chrome"));
  });

  let count = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const call = waiting.get(id);
    if (!call) return;
    waiting.delete(id);
    if (error) call.reject(new Error(error.message));
    else call.resolve(result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++count;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  async function close() {
    await Promise.race([send("Browser.close").catch(() => {}), wait(2000)]);
    await Promise.race([gone, wait(3000)]);
    chrome.kill();
    await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(
      () => console.warn(`Couldn't delete ${profile}`),
    );
  }
  return { send, close };
}
