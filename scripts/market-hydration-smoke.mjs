#!/usr/bin/env node
// Optional local-only browser regression: node scripts/market-hydration-smoke.mjs http://127.0.0.1:8080/
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = new URL(process.argv[2] ?? "http://127.0.0.1:8080/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Local test server required");
assert.ok(["http:", "https:"].includes(url.protocol), "HTTP(S) required");
assert.equal(url.pathname, "/", "Open the market route");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  for (const viewport of [{ width: 412, height: 915 }, { width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport });
    let released = false;
    let releaseScripts;
    let scriptRequested;
    const gate = new Promise((resolve) => { releaseScripts = resolve; });
    const firstScript = new Promise((resolve) => { scriptRequested = resolve; });
    try {
      await page.route("**/*", async (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== url.origin) return route.abort();
        if (!released && request.resourceType() === "script") {
          scriptRequested();
          await gate;
        }
        await route.continue().catch(() => undefined);
      });
      await page.goto(url.href, { waitUntil: "commit" });
      const filters = page.locator("main button[aria-pressed]");
      await filters.first().waitFor();
      await Promise.race([firstScript, new Promise((_, reject) => {
        const timer = setTimeout(() => reject(new Error("No client script intercepted")), 10000);
        timer.unref();
      })]);
      assert.equal(await filters.count(), 12);
      assert.deepEqual(await filters.evaluateAll((buttons) => buttons.map((button) => button.disabled)), Array(12).fill(true));
      assert.equal(await page.getByRole("button", { name: "Umlauf sichern" }).isDisabled(), true);
      await page.getByRole("status").filter({ hasText: "Filter werden geladen" }).waitFor();
      const search = page.getByRole("button", { name: "Suche", exact: true });
      assert.equal(await search.getAttribute("aria-pressed"), "false");
      await search.evaluate((button) => button.click());
      assert.equal(await search.getAttribute("aria-pressed"), "false");
      released = true;
      releaseScripts();
      await page.waitForFunction(() => {
        const buttons = [...document.querySelectorAll("main button[aria-pressed]")];
        return buttons.length === 12 && buttons.every((button) => !button.disabled);
      });
      await page.getByRole("status").filter({ hasText: "Filter werden geladen" }).waitFor({ state: "hidden" });
      const choose = async (label) => {
        const button = page.getByRole("button", { name: label, exact: true });
        await button.click();
        await page.waitForFunction((name) => [...document.querySelectorAll("main button[aria-pressed]")].some((item) => item.textContent.trim() === name && item.getAttribute("aria-pressed") === "true"), label);
      };
      const cards = page.locator("main ul > li > a");
      const readCards = () => cards.evaluateAll((links) => links.map((link) => ({
        label: link.querySelector("p")?.textContent?.split(" · ")[0],
        title: link.querySelector("h2")?.textContent,
      })));
      const initialCards = await readCards();
      for (const [label, offer] of [["Suche", "Suche"], ["Verschenke", "Verschenke"], ["Direkter Tausch", "Direkter Tausch"], ["Kombiniert", "Kombinierter Tausch"], ["Biete", "Biete"]]) {
        await choose(label);
        assert.deepEqual(await readCards(), initialCards.filter((card) => card.label === offer));
      }
      await choose("Alle Inserate");
      assert.deepEqual(await readCards(), initialCards);
      for (const label of ["Gut", "Hilfe", "Flotte", "Alles", "Bis 5 km", "Abgeschlossen"]) await choose(label);
      assert.equal(await filters.evaluateAll((buttons) => buttons.every((button) => !button.disabled)), true);
      console.log(`PASS ${viewport.width}×${viewport.height}: 12 filters gated before JS, all enabled and working after hydration`);
    } finally {
      released = true;
      releaseScripts();
      await page.close();
    }
  }
} finally {
  await browser.close();
}
