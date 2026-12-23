// Record the README animation and preview image from the real page.
//
//   python -m http.server 8000 -d docs
//   cd web && npm install --no-save playwright-core
//   node ../tools/record.mjs http://localhost:8000 /usr/bin/google-chrome
//
// Needs ffmpeg. Writes docs/zoo.gif and docs/preview.png.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(join(process.cwd(), "package.json"))("playwright-core");
const [url, executablePath] = process.argv.slice(2);
const docs = fileURLToPath(new URL("../docs/", import.meta.url));
const TOUR = [["monkey", 14], ["duck", 20], ["mole", 16], ["dog", 18], ["sloth", 16]];

const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, reducedMotion: "reduce" });
await page.goto(url);
await page.evaluate(() => window.zoo.ready);
await page.addStyleTag({ content: "header,#job,.player,.ended,.story,.pen>h4,.prices,.hint,.buttons{display:none!important}.exhibit{padding:1.2rem!important;margin:-1.2rem;height:600px;overflow:hidden}h2{font-size:2.9rem!important}" });

await page.evaluate(() => { document.querySelector("#yours h3").textContent = "Repaired reward"; });

const frames = mkdtempSync(join(tmpdir(), "zoo-"));
const stage = page.locator(".exhibit");
let f = 0;
for (const [name, steps] of TOUR) {
  await page.evaluate((n) => window.zoo.open(n), name);
  for (let t = 0; t <= steps; t++) {
    await page.evaluate((s) => window.zoo.seek(s), t);
    const shot = { path: join(frames, `${String(f++).padStart(3, "0")}.png`) };
    await stage.screenshot(shot);
    // Give the title time to be read, and the ending time to sink in.
    if (t === 0 || t === steps) for (let k = 0; k < 4; k++) await stage.screenshot({ path: join(frames, `${String(f++).padStart(3, "0")}.png`) });
    if (name === "duck" && t === 11) await stage.screenshot({ path: join(docs, "preview.png") });
  }
}
await browser.close();

const filter = "scale=800:-1:flags=area,format=rgb24,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle";
execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", "4", "-i", join(frames, "%03d.png"), "-filter_complex", filter, join(docs, "zoo.gif")]);
