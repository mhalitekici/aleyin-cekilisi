import { test, expect, type Page } from "@playwright/test";
const names = ["Aleyna", "Mehmet", "Emre", "Zeynep", "Arzu"];
const url = "http://127.0.0.1:3417";
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}
test("Ekran boyutları ve deneme", async ({ page, browserName }) => {
  await page.goto("/");
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".art img").evaluate(async (el: HTMLImageElement) => {
      await new Promise(requestAnimationFrame);
      await el.decode();
    });
    await fits(page);
    if (browserName === "chromium" && [390, 1440].includes(width))
      await page.screenshot({
        path:
          "docs/screenshots/" + (width === 390 ? "mobile" : "desktop") + ".png",
        animations: "disabled",
      });
  }
  await page.goto("/#demo");
  await page.getByRole("button", { name: "Torbayı Salla" }).click();
  await expect(page.getByTestId("recipient")).toHaveText("Deniz");
});
test("Aile çekilişi", async ({ page, browser, browserName }) => {
  const mobile = browserName === "webkit";
  const errors: string[] = [];
  const observe = (p: Page) =>
    p.on("pageerror", (err) => errors.push(err.message));
  observe(page);
  async function shot(p: Page, name: string) {
    await fits(p);
    if (mobile) return;
    await p.evaluate(() => document.fonts.ready);
    if (
      name === "result" ||
      name === "completed" ||
      name === "wizard" ||
      name === "themes"
    ) {
      await p.waitForFunction(() =>
        [...document.querySelectorAll(".result,.enter")].every(
          (node) => getComputedStyle(node).opacity === "1",
        ),
      );
    }
    await p.screenshot({
      path: "docs/screenshots/" + name + ".png",
      fullPage: true,
      mask: [p.locator("code,.link")],
      maskColor: "#34415a",
    });
  }
  await page.goto("/");
  await page.locator(".hero").getByText("Çekiliş Oluştur").click();
  await expect(page.getByLabel("Çekiliş başlığı")).toBeVisible();
  await page.getByLabel("Çekiliş başlığı").fill("Yılbaşı Aile Çekilişi");
  await page.getByLabel("Organizatör adı").fill("Aleyna");
  await page.getByLabel("Hediye bütçesi").fill("500");
  await shot(page, "wizard");
  const next = () => page.getByRole("button", { name: "Devam Et" }).click();
  await next();
  await page.getByLabel("İsimler").fill(names.join("\n"));
  await next();
  await page.getByRole("button", { name: "Yılbaşı" }).click();
  await shot(page, "themes");
  await next();
  await page.getByRole("button", { name: "Çekilişi Oluştur" }).click();
  await expect(page.getByTestId("member")).toHaveCount(5);
  await shot(page, "organizer");
  const link = await page.locator(".link").innerText();
  const recipients = new Set<string>();
  const codes = new Set<string>();
  for (const who of ["Mehmet", "Aleyna", "Emre", "Zeynep", "Arzu"]) {
    const first = who === "Mehmet";
    const code = await page
      .getByTestId("member")
      .filter({ hasText: who })
      .locator("code")
      .innerText();
    expect(code).toMatch(/^\d{4}$/);
    codes.add(code);
    const p = await browser.newPage({
      viewport: page.viewportSize(),
      isMobile: mobile,
      reducedMotion: first && !mobile ? "no-preference" : "reduce",
    });
    observe(p);
    await p.goto(link);
    await expect(p.getByLabel("Kişisel kod")).toBeVisible();
    if (first) {
      await shot(p, "otp");
      const denied = await p.request.post(
        page.url().replace("/manage/", "/api/events/") + "/panel",
        { data: {}, headers: { origin: url } },
      );
      expect(denied.status()).toBe(401);
    }
    await p.getByLabel("Kişisel kod").fill(code);
    await p.getByRole("button", { name: "Çekilişime Katıl" }).click();
    await expect(p.getByText("Hoş geldin, " + who + "!")).toBeVisible();
    if (first) {
      if (!mobile) await expect(p.locator(".stage canvas")).toBeVisible();
      await shot(p, "bag");
      await p.getByText("Torbayı Salla").click();
      await p.getByText("Henüz Değil").click();
    }
    await p.getByText("Torbayı Salla").click();
    await p.getByText("Hazırım, Çekilişi Yap").click();
    if (first && !mobile) {
      await p.waitForSelector(".play");
      await p.waitForTimeout(2500);
      await shot(p, "animation");
    }
    const recipient = await p
      .getByTestId("recipient")
      .innerText({ timeout: 15000 });
    expect(names).toContain(recipient);
    expect(recipient).not.toBe(who);
    recipients.add(recipient);
    if (first) await shot(p, "result");
    await p.getByText("Kaydettim, Çekilişi Tamamla").click();
    await p.getByText("Evet, Tamamla").click();
    await expect(p.getByText("Çekilişin tamamlandı!")).toBeVisible();
    if (first) await shot(p, "completed");
    await p.reload();
    await expect(p.getByText(/daha önce görüntüledin/)).toBeVisible();
    const replay = await p.request.post(
      link.replace("/draw/", "/api/events/") + "/reveal",
      { data: { confirm: true, viewer: who }, headers: { origin: url } },
    );
    expect(replay.status()).toBe(409);
    await p.close();
    await page.getByLabel("Yenile").click();
    await expect(page.getByTestId("progress")).toContainText(
      recipients.size + " tamamlandı",
    );
  }
  expect(recipients.size).toBe(5);
  expect(codes.size).toBe(5);
  await page.getByText("Çekilişi Sil").click();
  await page.getByText("Evet, Sil").click();
  await expect(page).toHaveURL(url + "/");
  expect(errors).toEqual([]);
});
