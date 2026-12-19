import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const url = "http://localhost:5173/";
try {
  const host = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await host.goto(url);
  await host.waitForSelector("footer");
  await host.getByText("Controls", { exact: true }).click();
  await host.getByText("Dual Screen", { exact: true }).click();
  await host.waitForSelector(".card svg");
  const pin = (await host.locator(".card h3").innerText()).match(/[0-9]{6}/)[0];
  const phone = await browser.newPage({
    viewport: { width: 800, height: 400 },
  });
  await phone.goto(url + "?pad=");
  const enter = async (n) => {
    await phone.fill("input", n);
    await phone.click("form button");
  };
  await enter("000000");
  await phone.getByText(/Invalid, busy/).waitFor();
  await enter(pin);
  await phone.waitForTimeout(500);
  console.log(await phone.locator("body").innerText());
  await phone.waitForSelector(".remote", { timeout: 4000 });
  await host.keyboard.press("Escape");
  await phone.waitForSelector(".stick");
  const input = () =>
    host.evaluate(async () => {
      const { input } = await import("/src/game.ts");
      return { y: input.y, gas: input.keys.has("KeyW") };
    });
  async function steer(p) {
    const b = await p.locator(".stick").boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + 4, { steps: 4 });
    await p.waitForTimeout(250);
  }
  await steer(phone);
  assert.ok((await input()).y > 0.8);
  await phone.mouse.up();
  const btn = await phone.getByText("Gas", { exact: true }).boundingBox();
  await phone.mouse.move(btn.x + 25, btn.y + 25);
  await phone.mouse.down();
  await phone.waitForTimeout(200);
  assert.ok((await input()).gas);
  await phone.reload();
  await phone.waitForSelector(".stick");
  assert.equal((await input()).gas, false);
  console.log(
    "PIN rejection, pairing, input relay, release and reconnect passed",
  );
  await host.getByText("Controls", { exact: true }).click();
  await host.getByText("Mobile Touchscreen", { exact: true }).click();
  await host.keyboard.press("Escape");
  await host.getByText("Play as Guest", { exact: true }).click();
  await host.waitForSelector(".panel");
  await host.keyboard.press("Escape");
  await host.waitForSelector(".stick");
  await steer(host);
  assert.ok((await input()).y > 0.8);
  await host.mouse.up();
  await host.mouse.move(420, 175);
  await host.mouse.down();
  await host.mouse.move(520, 175, { steps: 3 });
  await host.mouse.up();
  assert.ok(
    await host.evaluate(
      async () => Math.abs((await import("/src/game.ts")).g.yaw) > 0.1,
    ),
  );
  console.log("Local pointer joystick and camera drag passed");
} finally {
  await browser.close();
}
