import { expect, test } from "@playwright/test";
import { site, text, emailLink, emailMessage, textLink, textMessage } from "../lib/site";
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
    await expect(page.locator("header a").last()).toHaveAttribute("href", text);
    expect(text).toMatch(/^sms:\+12402044820\?&body=/);
    await page.locator(".appointment").click();
    await expect(page).toHaveURL(/#services$/);
    await expect(page.getByRole("radio").first()).toBeChecked();
    await page.locator(".choices label").first().click();
    await expect(page.locator("h3:visible")).toHaveText("Sensual Massage");
    await expect(page.locator(".price:visible")).toHaveText("From $100 · 1 hour");
    await expect(page.getByRole("radio").first()).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("h3:visible")).toHaveText("Nuru Massage");
    const nuru = site.services[1];
    await expect(page.locator(".nuru .by-text .open-app")).toHaveAttribute("href", textLink(textMessage(nuru)));
    await expect(page.locator(".nuru .by-email .open-app")).toHaveAttribute("href", emailLink(emailMessage(nuru)));
    expect(emailLink(emailMessage(nuru))).toMatch(/^mailto:[^?]+\?subject=Appointment%20request&body=.*%0D%0A/);
    for (const option of ["email", "text"]) {
      await page.locator(".nuru .by-" + option + " summary").click();
      await expect(page.locator(".template:visible")).toHaveCount(1);
      await expect(page.locator(".template:visible")).toContainText("request a Nuru Massage (1 hour)");
    }
    await expect(page.locator("#contact a[href^='tel:']")).toHaveCount(0);
    await expect(page.locator(".request")).toHaveCount(0);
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
  await expect(page.locator("link[rel=canonical]")).toHaveJSProperty("href", site.url);
  await expect(page.locator("meta[name=robots]")).toHaveCount(0);
  await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", site.url + "social/bris-velvet-touch.png");
  const graph = JSON.parse(await page.locator("script[type='application/ld+json']").innerHTML())["@graph"];
  expect(graph[1].areaServed).toEqual(site.cities);
  expect(graph[1].description).toBe(site.description);
  expect(graph[1]).not.toHaveProperty("address");
  for (const service of site.services) {
    await page.locator(".choices label", { hasText: service.label }).click();
    await expect(page.locator("h3:visible")).toHaveText(service.label);
    await expect(page.locator(".reach:visible summary:visible")).toHaveCount(2);
  }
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
