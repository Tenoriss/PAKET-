import { chromium } from "playwright";
const b = await chromium.launch({
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  await p.goto("http://localhost:5173/");
  await p.waitForSelector("footer");
  const run = async (ids) =>
    p.evaluate(async (ids) => {
      const game = await import("/src/game.ts");
      if (ids[0] === 0) await game.start("Guest");
      const {
        g,
        action,
        accept,
        completeStop,
        interact,
        destination,
        finish,
        switchRide,
        update,
        openPanel,
        stop,
        input,
      } = game;
      const check = (test, label) => {
        if (!test) throw Error(label);
      };
      const reports = [];
      const tick = (n) => {
        for (let j = 0; j < n; j++) update(0.05, () => false);
      };
      if (ids[0] === 0) {
        openPanel("");
        input.keys.add("KeyW");
        tick(25);
        check(g.z < 0, "motorcycle acceleration");
        input.keys.clear();
        switchRide(7);
        action("Space");
        tick(3);
        check(g.y > 0, "foot jump");
        tick(20);
        switchRide(0);
      }
      for (const id of ids) {
        openPanel("");
        g.x = g.z = 0;
        g.y = 0;
        switchRide(id === 6 || id === 10 ? 4 : id === 7 ? 5 : id === 8 ? 6 : 0);
        accept(id);
        check(g.job === id, "availability " + id);
        interact();
        check(g.step === 1, "pickup " + id);
        interact();
        check(game.state().panel === "Scan parcel", "scanner");
        openPanel("");
        g.step = 2;
        if (id === 6) {
          switchRide(2);
          check(g.ride === 4, "oversized blocked");
        }
        if (stop()) {
          g.x = destination().x;
          g.z = destination().z;
          interact();
          check(game.state().panel === "Quest stop", "checkpoint");
          completeStop();
        }
        if (id === 8) {
          input.cool = 0;
          action("KeyF");
          tick(28);
          check(g.flown && g.y > 4, "dragon takeoff");
          action("KeyF");
          tick(65);
          check(g.y === 0, "dragon landing");
        }
        if (id === 0) {
          g.left = 0.4;
          tick(10);
        }
        g.x = destination().x;
        g.z = destination().z;
        interact();
        check(game.state().panel === "Customer", "recipient " + id);
        g.step = id === 4 ? 3 : 4;
        if (id === 4) interact();
        check(g.step === 4, "payment");
        const before = g.delivered;
        finish();
        finish();
        check(g.delivered === before + 1, "one reward");
        if (id === 0) check(g.late === 1 && g.rep === 3, "late rating");
        const unlock = game.jobs[id].unlock;
        if (unlock && unlock !== 6)
          check(g.mounts[unlock].owned, "unlocked " + unlock);
        reports.push([id, g.cash, g.xp, g.late]);
      }
      if (ids.includes(8)) {
        g.staff = 1;
        g.clock = 59.98;
        g.shift = true;
        tick(2);
        check(g.revenue > 0, "office");
        check(
          g.mounts.every((m) => m.owned),
          "all mounts",
        );
        for (let i = 0; i < 7; i++) {
          openPanel("");
          switchRide(i);
          input.cool = 0;
          action("KeyF");
          check(input.cool > 0, "ability " + i);
          input.fly = false;
          g.y = 0;
        }
        check(g.mounts[0].bond > 0, "bond");
      }
      return reports;
    }, ids);
  console.log(await run([0, 1, 2, 3, 4, 5, 6, 7]));
  await p.getByText("Mount Station", { exact: true }).click();
  for (const name of ["Hatch egg", "Feed hatchling", "Bond & ride"])
    await p.getByText(name, { exact: true }).click();
  console.log(await run([8, 9, 10, 11]));
  console.log("All progression checks passed");
} finally {
  await b.close();
}
