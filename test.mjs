import { chromium } from "playwright";
const browser = await chromium.launch({
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  }),
  page = await browser.newPage({ viewport: { width: 1280, height: 720 } }),
  url = "http://localhost:5173/";
page.setDefaultTimeout(12000);
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 200));
});
const click = (txt) => page.getByText(txt, { exact: true }).first().click(),
  press = (k) => page.keyboard.press(k),
  shot = async (name) => {
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${name}.jpg`, quality: 85 });
  },
  snap = () =>
    page.evaluate(async () => {
      const { g } = await import("/src/game.ts");
      const { input } = await import("/src/game.ts");
      return [
        g.z,
        g.clock,
        [...input.keys],
        input.speed,
        g.step,
        g.ride,
        g.delivered,
        g.cash,
      ];
    });
try {
  await page.goto(url);
  await page.waitForSelector("footer");
  await page.evaluate(() => document.fonts.ready);
  await shot("menu");
  await click("Continue with Google");
  await page.waitForSelector(".panel");
  console.log(await page.locator(".panel h2").innerText());
  await press("Escape");
  await click("Play as Guest");
  await click("Accept order");
  await shot("game");
  console.log(await snap());
  await press("e");
  await press("e");
  await click("Scan barcode");
  await click("Confirm route");
  await page.keyboard.down("w");
  for (let n = 0; n < 100; n++) {
    await page.waitForTimeout(150);
    let log = await snap();
    if (n % 8 === 0) console.log(log);
    if (log[0] < -35) break;
  }
  await page.keyboard.up("w");
  await page.keyboard.down("Space");
  await page.waitForTimeout(500);
  await page.keyboard.up("Space");
  console.log(await snap());
  await press("e");
  await click("Hand over parcel");
  await press("e");
  await click("Submit proof");
  console.log("delivered", await snap());
  await click("Explore");
  await press("m");
  await page.waitForSelector(".atlas");
  await press("m");
  await page.reload();
  await click("Play as Guest");
  await page.waitForSelector(".panel");
  console.log("restored", await snap());
  await press("Escape");
  await press("Escape");
  await click("Save & exit");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
  await click("Play Demo");
  await click("Start demo");
  await click("Rides");
  await page.locator(".grid button").nth(1).click();
  await click("Ride Horse");
  console.log("demo ride", await snap());
  await page.setViewportSize({ width: 844, height: 390 });
  await press("Escape");
  await click("Controls");
  await click("Mobile Touchscreen");
  await press("Escape");
  await press("Escape");
  await page.waitForSelector(".stick");
  await shot("touch");
  await press("Escape");
  await click("Controls");
  await click("Dual Screen");
  await page.waitForSelector(".card svg");
  const qr = await page.evaluate(
    async () => (await import("/src/game.ts")).state().qr,
  );
  const phone = await browser.newPage();
  await phone.goto(url + "?pad=" + qr.split("=")[1]);
  await phone.waitForSelector(".remote", { timeout: 7000 });
  console.log("paired");
  await phone.reload();
  await phone.waitForSelector(".remote", { timeout: 7000 });
  console.log("reconnected");
} catch (e) {
  console.log(e.message.slice(0, 500));
  console.log((await page.locator("body").innerText()).slice(0, 350));
  await shot("failure");
  process.exitCode = 1;
} finally {
  await browser.close();
}
