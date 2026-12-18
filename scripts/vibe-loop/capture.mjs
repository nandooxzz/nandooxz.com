import { chromium } from "playwright";
import fs from "node:fs";
const [, , dir, fps, count, size, gl] = process.argv;
const S = +size;
fs.mkdirSync(dir + "/frames", { recursive: true });
const args = gl === "gpu" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const b = await chromium.launch({ executablePath: process.env.EXE, args });
const p = await b.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
p.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
await p.goto("http://localhost:8765/index.html", { waitUntil: "networkidle" });
await p.evaluate(() => window.__hf.buildReady["sketch-scene"]);
await p.waitForTimeout(3000); // glb do nando
console.log("renderer:", await p.evaluate(() => { const g = document.createElement("canvas").getContext("webgl2"); const e = g.getExtension("WEBGL_debug_renderer_info"); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
const t0 = Date.now();
for (let i = 0; i < +count; i++) {
  const url = await p.evaluate((t) => {
    window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: t } }));
    return document.getElementById("stage").toDataURL("image/png");
  }, i / +fps);
  fs.writeFileSync(`${dir}/frames/f${String(i).padStart(4, "0")}.png`, Buffer.from(url.split(",")[1], "base64"));
}
console.log(`${count} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`, errs.join(" | ") || "no errors");
await b.close();
