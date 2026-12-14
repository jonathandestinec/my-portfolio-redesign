import { expect, test } from "@playwright/test";
import { featured, waitForHydration } from "./helpers";

const nextOf = (slug: string) => { const f = featured(); return f[(f.findIndex((p) => p.slug === slug) + 1) % f.length]; };

test("agrohub case study follows the reference case layout", async ({ page, isMobile }) => {
  await page.goto("/work/agrohub");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /^AgroHub: farmer cooperatives sell together/,
  );
  await expect(page.locator(".facts")).toContainText("What I did");
  await expect(page.getByRole("link", { name: "agro-hub.com.ng" })).toHaveAttribute(
    "href",
    "https://agro-hub.com.ng",
  );
  for (const t of ["Selling together", "Paid on delivery", "Built for phones"])
    await expect(page.getByRole("heading", { level: 2, name: t })).toBeVisible();
  await expect(page.getByRole("link", { name: `Next project: ${nextOf("agrohub").name} →` })).toHaveAttribute("href", `/work/${nextOf("agrohub").slug}`);
  await expect(page.getByText("How it's shipping")).toHaveCount(0);
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("link", { name: "← All works" }).first()).toBeVisible();
});

test("royal beads edo case study", async ({ page }) => {
  await page.goto("/work/royal-beads-edo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Royal Beads Edo: coral beads, tried on before they’re bought/);
  await expect(page.getByRole("link", { name: "royal-beads-edo.vercel.app" })).toHaveAttribute("href", "https://royal-beads-edo.vercel.app");
  for (const t of ["Sets for every occasion", "See it on you before you buy", "Build your wedding set", "Every enquiry, sorted"])
    await expect(page.getByRole("heading", { level: 2, name: t })).toBeVisible();
  await expect(page.getByRole("link", { name: `Next project: ${nextOf("royal-beads-edo").name} →` })).toHaveAttribute("href", `/work/${nextOf("royal-beads-edo").slug}`);
});

test("skyflo cafe case study", async ({ page }) => {
  await page.goto("/work/skyflo-cafe");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Skyflo Café: a café menu that turns into a WhatsApp order/);
  await expect(page.getByRole("link", { name: "skyflo-cafe.vercel.app" })).toHaveAttribute("href", "https://skyflo-cafe.vercel.app");
  for (const t of ["A menu the café runs itself", "Orders land in WhatsApp, ready to send", "Reviews, approved before they show", "An admin made for the owner’s phone"])
    await expect(page.getByRole("heading", { level: 2, name: t })).toBeVisible();
  await expect(page.getByRole("link", { name: `Next project: ${nextOf("skyflo-cafe").name} →` })).toHaveAttribute("href", `/work/${nextOf("skyflo-cafe").slug}`);
});

test("melissa branded case study", async ({ page }) => {
  await page.goto("/work/melissa-branded");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Melissa Branded: branding prices, before the budget talk/);
  await expect(page.locator(".facts")).toContainText("Lead developer · group project");
  await expect(page.getByRole("link", { name: "melissa-branded.vercel.app" })).toHaveAttribute("href", "https://melissa-branded.vercel.app");
  for (const t of ["Packages, with starting prices only", "An advisor that’s honest about budgets", "Enquiries that arrive ready to act on"])
    await expect(page.getByRole("heading", { level: 2, name: t })).toBeVisible();
});

test("huddle case study", async ({ page }) => {
  await page.goto("/work/huddle");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Huddle: where organisations bring their people together/);
  await expect(page.getByRole("link", { name: "huddleplat.vercel.app" })).toHaveAttribute(
    "href",
    "https://huddleplat.vercel.app",
  );
  for (const t of ["Functions, mixed per event", "One link, no passwords", "Money goes straight to the organisation"])
    await expect(page.getByRole("heading", { level: 2, name: t })).toBeVisible();
  await expect(page.getByRole("link", { name: `Next project: ${nextOf("huddle").name} →` })).toBeVisible();
});

test("works page: featured card plus client and experiment lists", async ({ page }) => {
  await page.goto("/works");
  const reads = page.getByRole("link", { name: "Read the case study" });
  const f = featured();
  await expect(reads).toHaveCount(f.length);
  for (const [i, p] of f.entries()) await expect(reads.nth(i)).toHaveAttribute("href", `/work/${p.slug}`);
  await expect(page.getByRole("heading", { name: "Client & collaborations" })).toBeVisible();
  await expect(page.getByText("Thymus Energy FZCO")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Experiments", exact: true })).toBeVisible();
});

test("/playground redirects to /works", async ({ page }) => {
  await page.goto("/playground");
  await expect(page).toHaveURL(/\/works$/);
});

test("experience page opens the card named in the hash", async ({ page }) => {
  await page.goto("/experience#nexorra-studio");
  await waitForHydration(page);
  const card = page.locator("#nexorra-studio");
  await expect(card).toHaveAttribute("open", "");
  await expect(card.locator(".chips")).toContainText("Socket.io");
});

test("education, stack and contact pages render", async ({ page }) => {
  await page.goto("/education");
  await expect(page.locator("#studies details.entry")).toHaveCount(2);
  await expect(page.locator("#certifications details.entry")).toHaveCount(1);
  await expect(page.locator("#certifications")).toContainText("DTC/NG/ISY/00309");
  await page.goto("/stack");
  await expect(page.getByRole("heading", { name: "How I use them" })).toBeVisible();
  await expect(page.locator(".facts")).toContainText("Frontend");
  await page.goto("/contact");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Have a role in mind?");
  await expect(page.locator("main").getByRole("link", { name: "Book a call" })).toBeVisible();
});

test("unknown work 404s", async ({ page }) => {
  expect((await page.goto("/work/nope"))!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
});

test("resume pdf downloads", async ({ request }) => {
  const res = await request.get("/resume.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
  expect(res.headers()["content-disposition"]).toContain("attachment");
  expect((await res.body()).subarray(0, 4).toString()).toBe("%PDF");
});
