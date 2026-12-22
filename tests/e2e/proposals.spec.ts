import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Must match playwright.config.ts webServer.env.
const ENTRY = "/studio-e2e-gate-01";
const hasDb = fs.existsSync(".env.local") && /^DATABASE_URL=/m.test(fs.readFileSync(".env.local", "utf8"));

test("visitors can’t reach the proposals admin, and unknown links reveal nothing", async ({ page, request }) => {
  for (const path of ["/desk", "/desk/00000000-0000-0000-0000-000000000000", "/api/desk/00000000-0000-0000-0000-000000000000/pdf"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const res = await page.goto("/p/acme-AAAAAAAAAAAAAAAAAAAAAA");
  expect(res!.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.getByRole("heading", { name: "This proposal is no longer available." })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect((await request.get("/api/p/acme-AAAAAAAAAAAAAAAAAAAAAA/pdf")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/p/");
  expect(sitemap).not.toContain("/for/");
  expect(sitemap).not.toContain("/desk");
});

async function createAndSend(page: Page, client: string) {
  await page.goto(ENTRY);
  await page.goto("/desk");
  await page.getByRole("button", { name: "New proposal" }).click();
  await page.waitForURL(/\/desk\/[0-9a-f-]{36}$/);
  await page.getByLabel("Client name").fill(client);
  await page.getByLabel("Contact name").fill("Ada Test");
  await page.getByLabel("Contact email").fill("ada@example.test");
  await page.getByLabel("In your words").fill("We lose orders in WhatsApp and nobody knows who paid.");
  await page.getByRole("button", { name: "Add objective" }).click();
  await page.getByPlaceholder("A measurable result").fill("Missed orders under 2 a week");
  await page.getByRole("button", { name: "Payments", exact: true }).click();
  await page.getByRole("button", { name: /^\+ AgroHub/ }).click();
  // Three options by default: price two of them, give each a deliverable, drop the third.
  const prices = page.getByRole("textbox", { name: /^Price/ });
  await prices.nth(0).fill("250,000");
  await prices.nth(1).fill("600,000");
  const addDeliverable = page.getByRole("button", { name: "Add deliverable" });
  await addDeliverable.nth(0).click();
  await page.getByPlaceholder("Deliverable").nth(0).fill("Order page");
  await addDeliverable.nth(1).click();
  await page.getByPlaceholder("Deliverable").nth(1).fill("Ordering portal");
  await page.getByRole("button", { name: "Remove option" }).nth(2).click();
  await page.getByRole("button", { name: "Add exclusion" }).click();
  await page.getByPlaceholder("e.g. Mobile apps for iOS or Android").fill("Mobile apps");
  await page.getByRole("button", { name: "Add criterion" }).click();
  await page.getByPlaceholder("e.g. A shop owner can place and pay for an order on a phone").fill("Orders can be placed on a phone");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("button", { name: "Sign and send" }).click();
  const linkField = page.getByLabel("Client link");
  await expect(linkField).toBeVisible({ timeout: 30_000 });
  const url = new URL(await linkField.inputValue());
  return { admin: page.url(), path: url.pathname };
}

test.describe("proposal lifecycle", () => {
  test.skip(!hasDb, "needs DATABASE_URL in .env.local (a non-production Neon branch)");
  test.describe.configure({ mode: "serial" });
  test.skip(({ isMobile }) => isMobile, "driven from the desktop project; the client side uses a phone context");

  test("pick an option on a phone, draw a signature, pay the deposit invoice, accept, balance", async ({ page, browser, playwright }) => {
    // Bank details for the invoices.
    await page.goto(ENTRY);
    await page.goto("/desk/settings");
    await page.getByLabel("Business name").fill("Destine Jonathan");
    await page.getByLabel("Phone").fill("+234 800 000 0000");
    await page.getByLabel("Bank").fill("Test Bank");
    await page.getByLabel("Account name").fill("Destine Jonathan");
    await page.getByLabel("Account number").fill("0123456789");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved. New invoices use these details.")).toBeVisible();

    const { admin, path } = await createAndSend(page, "E2E Options Co");
    expect(path).toMatch(/^\/p\/e2e-options-co-[0-9A-Za-z]{22}$/);

    const base = page.url().split("/desk")[0];
    // Checking it myself leaves it "sent": from a device that has used the desk, and from "Open" alone.
    const mine = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: base });
    await mine.request.get(ENTRY);
    await mine.clearCookies({ name: "__studio" });
    const fresh = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: base });
    const ticket = await page.locator('input[name="ticket"]').inputValue();
    await fresh.request.post(`/api${path}/mine`, { form: { ticket } });
    for (const ctx of [mine, fresh]) {
      const me = await ctx.newPage();
      await me.goto(path);
      await expect(me.getByRole("heading", { name: /Proposal for E2E Options Co/ })).toBeVisible();
    }
    await page.waitForTimeout(1500); // views are written after the page is served
    await page.reload();
    await expect(page.getByRole("heading", { name: "Sent", exact: true })).toBeVisible();
    await mine.close();
    await fresh.close();

    const phone = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: base });
    const client = await phone.newPage();
    const res = await client.goto(path);
    expect(res!.headers()["x-robots-tag"]).toContain("noindex");
    await expect(client.getByRole("heading", { name: /Proposal for E2E Options Co/ })).toBeVisible();
    await expect(async () => {
      await page.reload();
      await expect(page.getByRole("heading", { name: "Viewed", exact: true })).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    await expect(client.getByRole("heading", { name: "In your words" })).toBeVisible();
    await expect(client.getByText("We lose orders in WhatsApp")).toBeVisible();
    await expect(client.getByRole("heading", { name: "Not included" })).toBeVisible();
    await expect(client.getByRole("heading", { name: "How to say yes" })).toBeVisible();

    // The recommended option (Standard) is selected; switch to Essential.
    await expect(client.getByText(/You’ve selected Standard/)).toBeVisible();
    await client.locator(".pp-option", { hasText: "Essential" }).click();
    await expect(client.getByRole("radio", { name: /Essential/ })).toBeChecked();
    await expect(client.getByText(/You’ve selected Essential \(₦250,000\.00\)/)).toBeVisible();
    await expect(client.locator(".pp-contract").first()).toContainText("the Essential option");

    await client.getByRole("tab", { name: "Draw" }).click();
    const pad = client.getByLabel("Draw your signature");
    const box = (await pad.boundingBox())!;
    await client.mouse.move(box.x + 20, box.y + box.height / 2);
    await client.mouse.down();
    for (let i = 1; i <= 12; i++) await client.mouse.move(box.x + 20 + i * 18, box.y + box.height / 2 + (i % 2 ? -14 : 14));
    await client.mouse.up();
    await client.getByLabel("I have read and agree").check();
    await expect(client.getByText(/You’re signing for Essential/)).toBeVisible();
    await client.getByRole("button", { name: "Sign the agreement" }).click();
    await expect(client.getByText(/Signed by Ada Test/)).toBeVisible({ timeout: 30_000 });
    await expect(client.getByRole("heading", { name: "What you chose" })).toBeVisible();
    await expect(client.getByText("Next: pay the deposit of ₦125,000.00")).toBeVisible();

    const pdf = await client.request.get(path.replace("/p/", "/api/p/") + "/pdf");
    expect(pdf.headers()["content-type"]).toBe("application/pdf");

    // The invoice: all nine lines, bank details, no Paystack button without a key.
    await client.getByRole("link", { name: "View invoice and pay" }).click();
    await expect(client.getByRole("heading", { name: /Invoice \d{4}-\d{3}/ })).toBeVisible();
    for (const line of ["Destine Jonathan", "+234 800 000 0000", "Issued", "Due", "E2E Options Co", "Essential: 50% deposit", "Deposit due now", "₦125,000.00", "0123456789", "1.5% per month"])
      await expect(client.getByText(line).first()).toBeVisible();
    const invoicePdf = await client.request.get(new URL(client.url()).pathname.replace("/i/", "/api/i/") + "/pdf");
    expect(invoicePdf.headers()["content-type"]).toBe("application/pdf");

    // The owner marks the transfer paid, accepts the work: the balance invoice follows.
    await page.goto(admin);
    await expect(page.getByRole("heading", { name: "Signed", exact: true })).toBeVisible();
    await expect(page.getByText("Chose Essential")).toBeVisible();
    page.on("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Mark paid (transfer)" }).click();
    await expect(page.getByText(/Paid .* by transfer/)).toBeVisible();
    await page.getByRole("button", { name: "Mark work accepted" }).click();
    await expect(page.getByText(/Balance · ₦125,000\.00/)).toBeVisible();
    await client.goto(path);
    await expect(client.getByText("Deposit received.")).toBeVisible();
    await expect(client.getByText("Next: pay the balance of ₦125,000.00")).toBeVisible();

    const again = await client.request.post(path.replace("/p/", "/api/p/") + "/sign", { data: {} });
    expect(again.status()).toBe(409);
    await phone.close();
  });

  test("an introduction: write it, open it on a phone, mark it sent, count the visit, start a proposal", async ({ page, browser, playwright }) => {
    await page.goto(ENTRY);
    await page.goto("/desk/introductions");
    await page.getByRole("button", { name: "New introduction" }).click();
    await page.waitForURL(/\/desk\/introductions\/[0-9a-f-]{36}\/edit$/);
    await page.getByLabel("Business name").fill("E2E Bakes by Ada");
    await page.getByLabel("Short name").fill("E2E Bakes");
    await page.getByLabel("Speak to").fill("Ada");
    await page.getByLabel("The idea").fill("I have an idea for E2E Bakes.");
    await expect(page.getByLabel("You’re based in")).toHaveValue("Abuja");
    await page.getByLabel("You’re based in").selectOption("Benin City");
    await page.getByLabel(/^Hello/).fill("I’m Destine, a developer in [my city].");
    await page.getByLabel("Pixel scene").selectOption("cake");
    await page.getByRole("button", { name: "Add something" }).click();
    await page.getByLabel("What you noticed, 1").fill("Prices are spread out");
    await page.getByLabel("Where you saw it, 1").fill("Seen in captions");
    await page.getByLabel("Your WhatsApp number").fill("0800 000 0000");
    await page.getByLabel("Their logo").setInputFiles("public/work/skyflo-cafe/cover/image.jpg");
    await expect(page.getByText("Uploaded. Save to keep it.")).toBeVisible();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes("/file?kind=card") && r.ok()),
      page.getByLabel("Photo card").setInputFiles("public/work/skyflo-cafe/cover/image.jpg"),
    ]);
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    await page.getByRole("link", { name: "Done" }).click();
    const [mine] = await Promise.all([page.context().waitForEvent("page"), page.getByRole("button", { name: "Open the page" }).click()]);
    await mine.waitForURL(/\/for\//);
    expect(new URL(mine.url()).origin).toBe(new URL(page.url()).origin);
    const path = new URL(mine.url()).pathname;
    expect(new URL(mine.url()).search).toBe("");
    await mine.close();
    expect(path).toMatch(/^\/for\/e2e-bakes-[0-9A-Za-z]{22}$/);
    await page.getByRole("button", { name: "Mark as sent" }).click();
    await expect(page.getByText("Not opened yet.")).toBeVisible();

    const phone = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: page.url().split("/desk")[0] });
    // The app drawing the link preview doesn't count, the person does.
    const shared = await (await phone.request.get(path, { headers: { "user-agent": "WhatsApp/2.23.20.0 A" } })).text();
    const head = shared.slice(0, shared.indexOf("</head>"));
    expect(head).toContain('property="og:title" content="An idea for E2E Bakes, from Destine Jonathan"');
    expect(head).toMatch(/name="robots" content="noindex/);
    const picture = new URL(/property="og:image" content="([^"]+)"/.exec(head)![1].replaceAll("&amp;", "&"));
    expect(picture.pathname).toBe(`/api${path}/card`);
    const card = await phone.request.get(picture.pathname + picture.search, { headers: { "user-agent": "WhatsApp/2.23.20.0 A" } });
    expect(card.headers()).toMatchObject({ "content-type": "image/jpeg", "x-robots-tag": expect.stringContaining("noindex") });
    expect((await card.body()).length).toBeLessThan(600_000);
    expect((await phone.request.get("/api/for/e2e-bakes-AAAAAAAAAAAAAAAAAAAAAA/card")).status()).toBe(404);
    await phone.request.get(path, { headers: { "sec-purpose": "prefetch" } });
    // A made-up ticket shows the page but doesn't make the device mine.
    const forged = await phone.request.post(`/api${path}/mine`, { form: { ticket: "9999999999999.x" }, maxRedirects: 0 });
    expect([forged.status(), forged.headers()["set-cookie"]]).toEqual([303, undefined]);
    const client = await phone.newPage();
    const res = await client.goto(path);
    expect(res!.headers()["x-robots-tag"]).toContain("noindex");
    await expect(client.getByRole("heading", { name: "Hi Ada." })).toBeVisible();
    await expect(client.getByText("I’m Destine, a developer in Benin City.")).toBeVisible();
    await expect(client.getByText("Seen in captions")).toHaveCount(0);
    await expect(client.getByRole("link", { name: "Message me on WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/2348000000000\?text=/);
    expect((await client.request.get(path.replace("/for/", "/api/for/") + "/logo")).headers()["content-type"]).toBe("image/jpeg");
    const wide = await client.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(wide).toBe(false);
    await phone.close();

    // My own visits don't count, even after the desk's cookie has run out.
    const old = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: page.url().split("/desk")[0] });
    await old.request.get(ENTRY);
    await old.clearCookies({ name: "__studio" });
    expect((await old.cookies()).map((c) => c.name)).toContain("__mine");
    expect((await old.request.get("/desk")).status()).toBe(404);
    await (await old.newPage()).goto(path);
    await old.close();
    // The same from "Open the page" alone, when this address has never seen the desk.
    const fresh = await browser.newContext({ ...playwright.devices["iPhone 13"], baseURL: page.url().split("/desk")[0] });
    const ticket = await page.locator('input[name="ticket"]').inputValue();
    await fresh.request.post(`/api${path}/mine`, { form: { ticket } });
    expect((await fresh.cookies()).map((c) => c.name)).toEqual(["__mine"]);
    await (await fresh.newPage()).goto(path);
    await fresh.close();

    await expect(async () => {
      await page.reload();
      await expect(page.getByText(/Opened 1 time,/)).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    await page.getByRole("button", { name: "Start a proposal" }).click();
    await page.waitForURL(/\/desk\/[0-9a-f-]{36}$/);
    await expect(page.getByLabel("Client name")).toHaveValue("E2E Bakes by Ada");
    await expect(page.getByLabel("In your words")).toHaveValue(/From my research/);
  });

  test("discovery notes start a proposal in the client’s words", async ({ page }) => {
    await page.goto(ENTRY);
    await page.goto("/desk/discovery");
    await page.getByRole("button", { name: "New conversation" }).click();
    await page.waitForURL(/\/desk\/discovery\/[0-9a-f-]{36}$/);
    await page.getByLabel("Business name").fill("E2E Bakery");
    await page.getByLabel("Who you spoke to").fill("Tunde");
    await page.getByLabel("What part of that goes wrong most often?").fill("Customers say they paid and we can’t find it.");
    await page.getByLabel("The value number").fill("About 5 disputes a week");
    await page.getByLabel("Decision-maker").fill("Mrs Bello");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    await page.getByRole("button", { name: "Start a proposal" }).click();
    await page.waitForURL(/\/desk\/[0-9a-f-]{36}$/);
    await expect(page.getByLabel("Client name")).toHaveValue("E2E Bakery");
    await expect(page.getByLabel("Contact name")).toHaveValue("Mrs Bello");
    await expect(page.getByLabel("In your words")).toHaveValue("Customers say they paid and we can’t find it.");
    await expect(page.getByPlaceholder("A measurable result")).toHaveValue("Fix this: About 5 disputes a week");
  });

  test("a passcode guards the link; withdrawing it hides everything", async ({ page, browser }) => {
    const { path } = await createAndSend(page, "E2E Locked Co");
    await page.getByRole("button", { name: "Add a passcode" }).click();
    await page.getByLabel("Passcode").fill("lagos-2026");
    await page.getByRole("button", { name: "Set", exact: true }).click();
    await expect(page.getByRole("button", { name: "Change passcode" })).toBeVisible();

    const other = await browser.newContext({ baseURL: page.url().split("/desk")[0] });
    const client = await other.newPage();
    await client.goto(path);
    await expect(client.getByRole("heading", { name: "This proposal is protected." })).toBeVisible();
    await expect(client.getByText("E2E Locked Co")).toHaveCount(0);
    expect((await client.request.get(path.replace("/p/", "/api/p/") + "/pdf")).status()).toBe(404);
    await client.getByLabel("Passcode").fill("wrong");
    await client.getByRole("button", { name: "Open proposal" }).click();
    await expect(client.getByText("That passcode isn’t right.")).toBeVisible();
    await client.getByLabel("Passcode").fill("lagos-2026");
    await client.getByRole("button", { name: "Open proposal" }).click();
    await expect(client.getByRole("heading", { name: /Proposal for E2E Locked Co/ })).toBeVisible();

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Withdraw" }).click();
    await expect(page.getByRole("heading", { name: "Withdrawn", exact: true })).toBeVisible();
    await client.reload();
    await expect(client.getByRole("heading", { name: "This proposal is no longer available." })).toBeVisible();
    await expect(client.getByText("E2E Locked Co")).toHaveCount(0);
    await other.close();
  });
});
