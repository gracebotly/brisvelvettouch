import { expect, test } from "@playwright/test";
import { site } from "../lib/site";
import { addDays } from "../lib/request-message";
import { today } from "../lib/inquiry-validation";

for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1280, 800], [1440, 900]]) {
  test("contact flow at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const heading = page.locator("h1");
    expect(await heading.innerText()).toBe("Body-to-Body\nSensual Massage");
    const lines = await heading.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
    expect(lines).toBeCloseTo(2, 1);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    if (width === 375) await expect(page.locator(".appointment")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("header a").first()).toHaveAttribute("href", "tel:+12402044820");
    await expect(page.locator("header a")).toHaveCount(1);
    await page.locator(".appointment").click();
    await expect(page).toHaveURL(/#services$/);
    // Services come first. The form stays closed until one is requested.
    const form = page.locator("#contact");
    const send = page.getByRole("button", { name: "Copy message" });
    await expect(page.locator(".card:visible")).toHaveCount(2);
    await expect(page.locator(".card .price")).toHaveText(["$250 · 1 hour", "$350 · 1 hour"]);
    await expect(form).toBeHidden();
    await page.getByRole("button", { name: "Request Sensual Massage" }).click();
    await expect(form.locator("h3")).toHaveText("Request Sensual Massage");
    await expect(form.locator("h3")).toBeInViewport();
    await page.getByRole("button", { name: "Close the form" }).click();
    await expect(form).toBeHidden();
    await expect(page.getByRole("button", { name: "Request Sensual Massage" })).toBeFocused();
    await page.getByRole("button", { name: "Request Sensual Massage" }).click();
    await send.click();
    await expect(page.locator("#name-error")).toBeVisible();
    await expect(page.getByLabel("Your name")).toBeFocused();
    await page.getByLabel("Your name").fill("Sam");
    await expect(page.locator("#name-error")).toHaveCount(0);
    // Every tap rewrites the message.
    await page.getByRole("button", { name: "Request Nuru Massage" }).click();
    await expect(form.locator("h3")).toHaveText("Request Nuru Massage");
    await expect(page.getByLabel("Your name")).toHaveValue("Sam");
    await send.click();
    await expect(page.locator("#time-error")).toHaveText("Please choose an hour.");
    await page.getByLabel("Hour").selectOption("7");
    await expect(page.locator(".bubble")).toContainText(" at 7:00 PM.");
    await page.locator(".time label", { hasText: ":30" }).click();
    await page.locator(".time label", { hasText: "AM" }).click();
    await page.locator(".chips label", { hasText: "My place" }).click();
    await page.locator(".chips label", { hasText: "Pick a date" }).click();
    await send.click();
    await expect(page.locator("#date-error")).toBeVisible();
    await page.getByLabel("Preferred date").fill(addDays(today(), 3));
    const bubble = page.locator(".bubble");
    await expect(bubble).toContainText("I'm Sam. I'd like to request a Nuru Massage (1 hour) at my place on ");
    await expect(bubble).toContainText(" at 7:30 AM. Are you available?");
    await expect(page.locator("a.on-touch")).toHaveAttribute("href", /^sms:\+12402044820\?&body=Hi%20Bri%2C%20I'm%20Sam/);
    await page.locator(".choices label", { hasText: "Email" }).click();
    await page.getByLabel("Phone number (optional)").fill("240-555-0100");
    await expect(bubble).toContainText("My phone number is 240-555-0100.");
    await expect(page.locator("a.on-touch")).toHaveAttribute("href", /^mailto:[^?]+\?subject=Appointment%20request&body=Hi%20Bri/);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
  });
}

test("server HTML and contact links without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-robots-tag"]).toBeUndefined();
  await expect(page).toHaveTitle(site.title);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Body-to-Body Sensual Massage");
  await expect(page.locator(".signature")).toHaveText("Unhurried. Attentive. Personal.");
  await expect(page.locator(".hero p.intro")).toHaveCount(1);
  await expect(page.locator("meta[property='og:title']")).toHaveAttribute("content", site.title);
  await expect(page.locator("meta[property='og:description']")).toHaveAttribute("content", site.description);
  await expect(page.locator("meta[name=description]")).toHaveAttribute("content", site.description);
  expect(site.description).toContain("Nuru massage");
  await expect(page.locator("link[rel=canonical]")).toHaveJSProperty("href", site.url);
  await expect(page.locator("meta[name=robots]")).toHaveCount(0);
  await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", site.url + "social/bris-velvet-touch.png");
  const graph = JSON.parse(await page.locator("script[type='application/ld+json']").innerHTML())["@graph"];
  expect(graph[1].areaServed).toEqual(site.cities);
  expect(graph[1].description).toBe(site.description);
  expect(graph[1]).not.toHaveProperty("address");
  // Both services are in the HTML for search engines, and both cards show without scripts.
  for (const service of site.services) {
    await expect(page.locator(".card h3", { hasText: service.label })).toBeVisible();
    await expect(page.locator(".card .description", { hasText: service.description })).toBeVisible();
  }
  await expect(page.locator("#contact")).toBeHidden();
  // The first question is open, and the rest open on tap without scripts.
  const questions = page.locator("#faq details");
  await expect(questions).toHaveCount(4);
  await expect(questions.locator("h3")).toHaveText(site.faq.items.map(item => item.question));
  await expect(questions.locator("p")).toHaveText(site.faq.items.map(item => item.answer));
  await expect(questions.first().locator("p")).toBeVisible();
  await expect(questions.nth(1).locator("p")).toBeHidden();
  await questions.nth(1).locator("summary").click();
  await expect(questions.nth(1).locator("p")).toHaveText(site.faq.items[1].answer);
  await page.close();
});

test("production routes and disabled email", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: " + site.url + "sitemap.xml");
  expect((await (await request.get("/sitemap.xml")).text()).match(/<loc>.*?<\/loc>/g)).toEqual(["<loc>" + site.url + "</loc>"]);
  expect((await request.get("/missing")).status()).toBe(404);
  const redirect = await request.get("/some/path?a=1", { headers: { Host: "www.brisvelvettouch.com" }, maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe(site.url + "some/path?a=1");
  const png = await (await request.get("/social/bris-velvet-touch.png")).body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect((await request.post("/api/inquiries", { form: {} })).status()).toBe(422);
  expect((await request.post("/api/inquiries", {
    form: {
      name: "Test", phone: "240-555-0100", email: "test@example.org", service: "nuru",
      date: today(), time: "evening",
    },
  })).status()).toBe(503);
});
