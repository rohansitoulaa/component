import { writeFileSync } from "node:fs";
import { repo } from "./build.mjs";
const { openChrome } = await import(`file:///${repo}/scripts/chrome.mjs`);
export async function open() {
  const chrome = await openChrome();
  return { close: () => chrome.close(), async page(url, width, height, { full, file, wait = 900, run, scale = 1 } = {}) {
    const { targetId } = await chrome.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await chrome.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (m, p) => chrome.send(m, p, sessionId);
    const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
    await send("Page.navigate", { url }); await new Promise((r) => setTimeout(r, wait)); await ev("document.fonts.ready.then(()=>0)");
    const h = full ? await ev("document.documentElement.scrollHeight") : height;
    if (full) { await send("Emulation.setDeviceMetricsOverride", { width, height: h, deviceScaleFactor: scale, mobile: false }); await new Promise((r) => setTimeout(r, wait)); }
    const result = run && (await run(ev, send));
    if (file) { const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full, clip: full ? { x: 0, y: 0, width, height: h, scale: 1 } : undefined }); writeFileSync(file, Buffer.from(data, "base64")); }
    await chrome.send("Target.closeTarget", { targetId }); return result;
  } };
}
