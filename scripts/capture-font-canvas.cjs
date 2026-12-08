/**
 * Screenshots for /fonts/canvas (Dec 8, 2026): the real navigation in each
 * candidate font, at rest and with the CRM flyout open. Run with the dev
 * server up:  node scripts/capture-font-canvas.cjs [baseUrl]
 * Writes public/font-canvas/<font-id>-nav.png and -flyout.png.
 * Needs Playwright (PLAYWRIGHT_PATH, or a local install).
 */
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const BASE = process.argv[2] || "http://localhost:3000";
const OUT = path.join(__dirname, "..", "public", "font-canvas");
const TODAY = ["inter", "system", "roboto", "open-sans", "lato", "poppins", "montserrat", "merriweather"];
const MORE = ["outfit", "urbanist", "plus-jakarta-sans", "source-sans-3", "ibm-plex-sans", "work-sans", "lora", "source-serif-4", "libre-baskerville", "nunito", "quicksand", "varela-round"];
const CLIP = { x: 0, y: 32, width: 600, height: 868 };

(async () => {
  const b = await chromium.launch({ args: ["--mute-audio"] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(BASE + "/fonts", { waitUntil: "networkidle" });
  await p.waitForTimeout(3000);
  const panel = p.locator('section[aria-label="Font picks"]');
  await panel.getByRole("button", { name: "Show more font families" }).click();
  for (const id of [...TODAY, ...MORE]) {
    await p.evaluate(() => { const el = document.querySelector("[data-font-picks]"); if (el) el.style.display = ""; });
    await panel.locator(`[data-font-id="${id}"]`).click();
    await p.evaluate(() => { document.querySelector("[data-font-picks]").style.display = "none"; });
    await p.mouse.move(900, 56);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(OUT, `${id}-nav.png`), clip: CLIP });
    const crm = p.locator("[data-nav-column]").getByText("CRM", { exact: true }).first();
    await crm.click();
    await p.waitForTimeout(900);
    await p.mouse.move(900, 56);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, `${id}-flyout.png`), clip: CLIP });
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    console.log("captured", id);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
