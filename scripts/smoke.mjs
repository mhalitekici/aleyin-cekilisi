import { chromium } from "playwright";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const origin = process.argv[2];
if (!/^https:\/\/aleyin-cekilisi(?:-[a-z0-9-]+)?\.vercel\.app$/.test(origin))
  throw Error("Geçerli Vercel üretim adresini gir.");
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
});
const errors = [];
const watch = (p) => p.on("pageerror", () => errors.push("pageerror"));
watch(page);
const call = async (p, path, data = {}) => {
  const response = await p.request.post(origin + "/api/events/" + path, {
    data,
    headers: { origin },
    timeout: 30000,
  });
  if (!response.headers()["cache-control"]?.includes("no-store"))
    throw Error("no-store yok");
  return { status: response.status(), body: await response.json() };
};
let slug;
try {
  const home = await page.goto(origin);
  assert(home?.ok());
  await page.locator(".art img").evaluate((el) => el.decode());
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log("OK ana sayfa, görsel, mobil genişlik");
  const names = ["Test A", "Test B", "Test C"];
  const result = await call(page, "create", {
    title: "Geçici yayın testi",
    organizer: "Deneme",
    theme: "winter",
    date: "",
    description: "",
    budget: "",
    currency: "TRY",
    requestId: randomUUID(),
    names,
  });
  assert.equal(result.status, 200);
  slug = result.body.slug;
  const manage = origin + "/manage/" + slug,
    link = origin + "/draw/" + slug;
  await page.goto(manage);
  await page.getByTestId("member").first().waitFor({ timeout: 16000 });
  const panel = (await call(page, slug + "/panel")).body;
  assert.equal(panel.people.length, 3);
  assert.equal(new Set(panel.people.map((p) => p.code)).size, 3);
  assert(!JSON.stringify(panel).match(/recipient|assignment/));
  console.log("OK kalıcılık, kodlar, yönetim gizliliği");
  const restored = await browser.newPage();
  await restored.goto(manage + "#" + panel.recovery);
  await restored.getByTestId("member").first().waitFor({ timeout: 16000 });
  assert(!restored.url().includes("#"));
  await restored.close();
  console.log(
    "OK ayrı tarayıcı oturumunda yönetim erişimi ve özel anahtarın adresten temizlenmesi",
  );
  const recipients = new Set();
  for (const [i, person] of panel.people.entries()) {
    assert(/^\d{4}$/.test(person.code));
    const guest = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      reducedMotion: i ? "reduce" : "no-preference",
    });
    watch(guest);
    assert.equal((await call(guest, slug + "/panel")).status, 401);
    await guest.goto(link);
    await guest.getByLabel("Kişisel kod").fill(person.code);
    await guest.getByText("Çekilişime Katıl").click();
    await guest
      .getByText("Hoş geldin, " + person.name + "!")
      .waitFor({ timeout: 14000 });
    if (!i) await guest.locator("canvas").waitFor({ timeout: 18000 });
    await guest.getByText("Torbayı Salla").click();
    await guest.getByText("Hazırım, Çekilişi Yap").click();
    const recipient = await guest
      .getByTestId("recipient")
      .innerText({ timeout: 20000 });
    assert(names.includes(recipient) && recipient !== person.name);
    recipients.add(recipient);
    assert(
      await guest.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await guest.getByText("Kaydettim, Çekilişi Tamamla").click();
    await guest.getByText("Evet, Tamamla").click();
    await guest.reload();
    await guest.getByText(/daha önce görüntüledin/).waitFor();
    assert.equal(
      (
        await call(guest, slug + "/reveal", {
          confirm: true,
          viewer: person.name,
        })
      ).status,
      409,
    );
    await guest.close();
  }
  assert.equal(recipients.size, 3);
  await page.getByLabel("Yenile").click();
  await page.getByText("3 tamamlandı · 0 bekliyor").waitFor();
  assert.equal(errors.length, 0);
  console.log(
    "OK 3 oturum, 3B, eşleşmeler, tekrar engeli, yetki, ilerleme, sayfa hataları",
  );
} catch (e) {
  console.error(
    "Test başarısız",
    e.name,
    e.code || "",
    e.stack
      .split("\n")
      .filter((l) => l.includes("smoke.mjs:"))
      .at(-1),
  );
  process.exitCode = 1;
} finally {
  if (slug) {
    try {
      assert.equal(
        (await call(page, slug + "/delete", { confirm: true })).status,
        200,
      );
      assert.equal((await call(page, slug + "/info")).status, 404);
      console.log("OK geçici etkinlik silindi, 404 doğrulandı");
    } catch {
      console.error("Silme kontrol edilmeli");
      process.exitCode = 1;
    }
  }
  await browser.close();
}
