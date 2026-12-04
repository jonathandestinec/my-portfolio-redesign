import type { Page } from "@playwright/test";

/** Resolves once React has attached to <main> (post-hydration signal). */
export async function waitForHydration(page: Page) {
  await page.waitForFunction(() => {
    const main = document.querySelector("main");
    return !!main && Object.keys(main).some((k) => k.startsWith("__reactFiber"));
  });
}

/** Scrolls the whole page in wheel steps so every reveal fires. */
export async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(40);
  }
}

/** Featured projects in the order set in the admin panel (each project's Order). */
export function featured(): { slug: string; name: string }[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require("node:fs") as typeof import("node:fs");
  return fs
    .readdirSync("content/projects")
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ slug: f.replace(/\.json$/, ""), ...JSON.parse(fs.readFileSync(`content/projects/${f}`, "utf8")) }))
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
    .map(({ slug, name }) => ({ slug, name }));
}
