import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Place queen at row 1, column 1" }).click();
  if (await page.locator(".queen").count() !== 1) throw new Error("A board click did not place a queen.");
  await page.getByRole("button", { name: "Undo move" }).click();
  if (await page.locator(".queen").count() !== 0) throw new Error("Undo did not restore the board.");
  await page.getByRole("button", { name: /Algorithm lab/ }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.waitForTimeout(850);
  if (await page.locator(".step-progress span").textContent() === "1 / 1 steps") throw new Error("Solver playback did not start.");
  await page.getByRole("button", { name: /Guided tour/ }).click();
  await page.getByRole("dialog").waitFor();
  await page.getByRole("button", { name: "Close tutorial" }).click();

  for (const viewport of [{ width: 1900, height: 900 }, { width: 1024, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Algorithm lab/ }).click();
    await page.locator(".tree-panel").waitFor();
    const layout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      treeRight: document.querySelector(".tree-panel")?.getBoundingClientRect().right,
      explanationRight: document.querySelector(".explanation-panel")?.getBoundingClientRect().right,
      explanationWidth: document.querySelector(".explanation-panel")?.getBoundingClientRect().width,
    }));
    console.log(`Algorithm Lab at ${viewport.width}px:`, layout);
    if (layout.scrollWidth > layout.clientWidth) {
      throw new Error(`Algorithm Lab overflows at ${viewport.width}px: ${layout.scrollWidth}px > ${layout.clientWidth}px.`);
    }
    if ((layout.treeRight ?? 0) > layout.clientWidth || (layout.explanationRight ?? 0) > layout.clientWidth) {
      throw new Error(`Algorithm panels extend beyond the ${viewport.width}px viewport.`);
    }
    if ((layout.explanationWidth ?? 0) < 200 && viewport.width >= 1024) {
      throw new Error(`Explanation panel is too narrow at ${viewport.width}px.`);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    h1: document.querySelector("h1")?.getBoundingClientRect().toJSON(),
    hero: document.querySelector(".hero-copy")?.getBoundingClientRect().toJSON(),
  }));
  console.log("Mobile dimensions:", dimensions);
  if (dimensions.scrollWidth > dimensions.clientWidth) {
    throw new Error(`Mobile layout overflows horizontally: ${dimensions.scrollWidth}px > ${dimensions.clientWidth}px.`);
  }
  if (errors.length) throw new Error(`Browser console errors: ${errors.join(" | ")}`);
  console.log("Browser smoke checks passed: board click, undo, solver playback, tutorial, and 390px layout.");
} finally {
  await browser.close();
}
