import { compatibility } from "./compat";
import * as T from "three";
import { buildWorld } from "./world";
import { updateAmbience } from "./ambience";
import {
  g,
  locals,
  input as v,
  update,
  prefs,
  state,
  patch,
  refresh,
  save,
  active,
  stop,
  destination,
  mount,
  hurt,
  cargo,
  roads,
} from "./game";
export function scene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    antialias: false,
    powerPreference: "low-power",
  });
  if (!context) return compatibility(canvas);
  const renderer = new T.WebGLRenderer({
      canvas,
      context,
      antialias: false,
      powerPreference: "low-power",
    }),
    world = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 340),
    sky = new T.Color("#72d6ff"),
    light = new T.HemisphereLight(0xfff9ef, 0xffdfbe, 1.9),
    sun = new T.DirectionalLight(0xfff1c5, 2);
  sun.position.set(-40, 70, 28);
  world.add(light, sun);
  world.background = sky;
  world.fog = new T.Fog(sky, 48, 150);
  const terrain = buildWorld(world);
  const box = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 12, 9),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 14),
    cone = new T.ConeGeometry(0.5, 1, 7),
    materials = new Map<string, T.MeshLambertMaterial>(),
    black = "#172747",
    gold = "#ffbb0b",
    white = "#fff7dd",
    blue = "#2562bf",
    red = "#ed4234",
    skin = "#ec9960",
    brown = "#773b2b";
  function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const m = new T.Group();
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function shape(
    parent: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    geo: T.BufferGeometry = box,
  ) {
    if (!materials.has(c))
      materials.set(c, new T.MeshLambertMaterial({ color: c }));
    const m = new T.Mesh(geo, materials.get(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  function human(parent: T.Group, c: string, courier = false) {
    const person = group(parent),
      legs: T.Group[] = [],
      arms: T.Group[] = [];
    shape(person, c, 0, 0.95, 0, 0.76, 0.92, 0.55, ball);
    shape(person, skin, 0, 1.63, 0, 0.92, 0.86, 0.86, ball);
    shape(person, courier ? gold : brown, 0, 1.83, 0.06, 1.02, 0.84, 1, ball);
    shape(
      person,
      courier ? gold : brown,
      0,
      1.57,
      0.28,
      0.96,
      0.52,
      0.55,
      ball,
    );
    if (courier) {
      shape(person, black, 0, 1.85, 0, 1.04, 0.16, 1.03, tube);
      shape(person, white, 0, 1.87, 0.07, 0.16, 0.81, 1, ball);
      shape(person, red, 0, 1.31, 0, 0.83, 0.18, 0.68, tube);
      shape(person, red, 0.25, 1.26, 0.5, 0.25, 0.09, 0.68).rotation.y = 0.45;
    }
    for (const s of [-1, 1]) {
      shape(person, black, s * 0.18, 1.63, -0.397, 0.095, 0.155, 0.065, ball);
      const leg = group(person, s * 0.18, 0.72);
      legs.push(leg);
      shape(leg, black, 0, -0.27, 0, 0.27, 0.59, 0.28);
      shape(leg, white, 0, -0.57, -0.055, 0.31, 0.2, 0.42, ball);
      const arm = group(person, s * 0.38, 1.19);
      arms.push(arm);
      shape(arm, c, 0, -0.23, 0, 0.24, 0.64, 0.3, ball);
      shape(arm, courier ? gold : skin, 0, -0.53, 0, 0.26, 0.29, 0.27, ball);
    }
    return { person, legs, arms };
  }
  const player = group(world),
    body = human(player, blue, true),
    parcel = group(player);
  shape(parcel, "#df8837", 0, 0, 0, 0.93, 0.78, 0.66);
  shape(parcel, "#ffe4a1", 0, 0, 0, 0.16, 0.79, 0.67);
  shape(parcel, white, 0.22, 0.1, 0.34, 0.32, 0.23, 0.02);
  for (let i = 0; i < 7; i++)
    shape(parcel, black, 0.12 + i * 0.034, 0.11, 0.354, 0.014, 0.13, 0.01);
  const shadow = shape(world, "#495557", 0, 0.06, 0, 1.45, 0.016, 2, tube),
    vehicles = Array.from({ length: 7 }, (_, i) => {
      const model = group(player),
        legs: T.Group[] = [],
        wings: T.Group[] = [],
        c = [
          gold,
          "#b96132",
          "#eb912f",
          "#ff8da3",
          "#96a4cb",
          "#62be51",
          "#16bdb3",
        ][i],
        saddle = shape(model, gold, 0, 0.94, 0, 0.75, 0.13, 0.74);
      if (!i) {
        shape(model, c, 0, 0.66, 0, 0.83, 0.75, 1.94, ball);
        shape(model, black, 0, 0.96, 0.05, 0.75, 0.22, 1.05, ball);
        shape(model, c, 0, 1.04, -0.73, 0.82, 1.02, 0.56, ball);
        shape(model, white, 0, 1.35, -0.93, 0.48, 0.48, 0.3, ball);
        shape(model, black, 0, 1.4, -0.65, 1.29, 0.09, 0.1);
        shape(model, red, 0, 0.78, 0.94, 0.48, 0.23, 0.1);
        for (const s of [-1, 1]) {
          shape(
            model,
            black,
            0,
            0.41,
            s * 0.82,
            0.36,
            0.84,
            0.84,
            tube,
          ).rotation.z = Math.PI / 2;
          shape(
            model,
            "#adc1c4",
            0,
            0.41,
            s * 0.82,
            0.38,
            0.45,
            0.45,
            tube,
          ).rotation.z = Math.PI / 2;
          shape(model, black, s * 0.55, 1.6, -0.65, 0.045, 0.45, 0.045);
          shape(model, white, s * 0.55, 1.83, -0.65, 0.26, 0.23, 0.14, ball);
        }
      } else {
        const big = i >= 4,
          y = i === 1 ? 1.65 : 1.27,
          w = big ? 1.24 : 0.95;
        shape(model, c, 0, 0.9, 0, w, 1, 2, ball);
        shape(model, c, 0, y, -0.93, w, 1, 1.05, ball);
        shape(
          model,
          i === 3 ? "#ed607a" : i === 2 ? white : c,
          0,
          y - 0.15,
          -1.36,
          w * 0.7,
          0.48,
          0.64,
          ball,
        );
        shape(
          model,
          c,
          0,
          0.91,
          1.04,
          0.31,
          0.32,
          big ? 1.48 : 0.77,
          ball,
        ).rotation.x = -0.32;
        for (const s of [-1, 1]) {
          for (const t of [-1, 1]) {
            const leg = group(model, s * w * 0.31, 0.73, t * 0.56);
            legs.push(leg);
            shape(leg, c, 0, -0.29, 0, 0.32, 0.74, 0.33, tube);
            shape(
              leg,
              i === 1 ? black : white,
              0,
              -0.61,
              0,
              0.34,
              0.22,
              0.38,
              tube,
            );
          }
          shape(
            model,
            black,
            s * w * 0.26,
            y + 0.09,
            -1.38,
            0.14,
            0.21,
            0.12,
            ball,
          );
          shape(
            model,
            white,
            s * w * 0.26,
            y + 0.12,
            -1.44,
            0.05,
            0.06,
            0.04,
            ball,
          );
          shape(
            model,
            i === 6 ? gold : c,
            s * w * 0.33,
            y + 0.44,
            -0.88,
            i === 4 ? 0.74 : 0.34,
            i === 4 ? 0.94 : 0.56,
            0.29,
            i === 4 ? ball : cone,
          ).rotation.z = -s * 0.3;
          if (i === 3)
            shape(
              model,
              brown,
              s * 0.14,
              y - 0.16,
              -1.66,
              0.09,
              0.12,
              0.07,
              ball,
            );
          if (i === 6) {
            const wing = group(model, s * 0.4, 1, 0.18);
            wings.push(wing);
            shape(wing, "#fa842f", s * 0.9, 0, 0, 2.1, 0.25, 1.24, ball);
            shape(wing, c, s * 0.9, 0.06, -0.32, 2.1, 0.2, 0.36, ball);
          }
        }
        if (i === 4)
          shape(model, c, 0, 0.87, -1.65, 0.32, 1.03, 0.32, tube).rotation.x =
            0.24;
        if (i === 2) shape(model, black, 0, y, -1.68, 0.21, 0.14, 0.09, ball);
        if (i === 1) shape(model, brown, 0, 1.54, -0.62, 0.36, 1.03, 0.4, ball);
        if (i === 5 || i === 6)
          for (let j = 0; j < 6; j++)
            shape(
              model,
              gold,
              0,
              1.34 - j * 0.08,
              0.4 + j * 0.23,
              0.4,
              0.52,
              0.42,
              cone,
            );
        model.scale.setScalar([1, 1.15, 0.86, 0.92, 1.45, 1.28, 1.23][i]);
      }
      return { model, legs, wings, saddle };
    });
  // Small speech bubbles over the NPCs: one canvas sprite each, drawn with
  // the same trick as the place signs, so they cost a texture and nothing else.
  const bubble = (text: string) => {
    const c = document.createElement("canvas"),
      x = c.getContext("2d")!;
    const paint = (t: string) => {
      x.font = "600 30px sans-serif";
      const w = Math.max(100, Math.min(520, Math.ceil(x.measureText(t).width) + 46));
      c.width = w;
      c.height = 90;
      x.font = "600 30px sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = "#fffdf5";
      x.strokeStyle = "#153459";
      x.lineWidth = 5;
      const lx = 3,
        rx = w - 3,
        top = 3,
        bot = 67,
        r = 20,
        mid = w / 2;
      x.beginPath();
      x.moveTo(lx + r, top);
      x.lineTo(rx - r, top);
      x.arcTo(rx, top, rx, top + r, r);
      x.lineTo(rx, bot - r);
      x.arcTo(rx, bot, rx - r, bot, r);
      x.lineTo(mid + 12, bot);
      x.lineTo(mid, 86);
      x.lineTo(mid - 12, bot);
      x.lineTo(lx + r, bot);
      x.arcTo(lx, bot, lx, bot - r, r);
      x.lineTo(lx, top + r);
      x.arcTo(lx, top, lx + r, top, r);
      x.closePath();
      x.fill();
      x.stroke();
      x.fillStyle = "#153459";
      x.fillText(t, mid, 35, w - 46);
    };
    paint(text);
    const texture = new T.CanvasTexture(c);
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: texture }));
    const fit = () => sprite.scale.set((c.width / 90) * 0.92, 0.92, 1);
    fit();
    return {
      sprite,
      set(t: string) {
        paint(t);
        texture.needsUpdate = true;
        fit();
      },
    };
  };
  const short = (s: string) => {
    const head = s.split(/[.!?]/)[0].trim();
    if (head.length <= 30) return head;
    const cut = head.slice(0, 30);
    return (cut.replace(/\s+\S*$/, "") || cut) + "…";
  };
  const staff = locals.map((n) => {
    const h = human(group(world), n.color);
    h.person.position.set(n.x, 0.15, n.z);
    shape(h.person, gold, 0, 2.12, 0, 1.05, 0.18, 1.04, tube);
    shape(h.person, gold, 0, 2.24, 0, 0.88, 0.34, 0.88, ball);
    const tag = bubble(short(n.line));
    tag.sprite.position.set(0, 3, 0);
    tag.sprite.visible = false;
    h.person.add(tag.sprite);
    return { ...h, tag: tag.sprite };
  });
  const customers = human(group(world), red),
    people = Array.from({ length: 20 }, (_, i) =>
      human(group(world), [gold, red, blue, "#299a7d"][i % 4]),
    ),
    cars = roads.map((_, i) => {
      const car = group(world);
      shape(car, [red, white, blue, gold][i % 4], 0, 0.69, 0, 1.96, 0.87, 3.83);
      shape(car, "#305677", 0, 1.23, 0, 1.74, 0.72, 2.43);
      shape(car, white, 0, 1.61, 0, 1.8, 0.12, 2.54);
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          shape(
            car,
            black,
            s * 0.92,
            0.41,
            t * 1.19,
            0.25,
            0.8,
            0.8,
            tube,
          ).rotation.z = Math.PI / 2;
      return car;
    });
  const custTag = bubble("📦");
  let tagJob = -2;
  custTag.sprite.position.set(0, 2.85, 0);
  customers.person.add(custTag.sprite);
  const barrier = group(world);
  for (let n = 0; n < 12; n++)
    shape(
      barrier,
      n % 2 ? gold : red,
      n * 0.41 - 2.25,
      0.63,
      0,
      0.42,
      1.2,
      0.6,
    );
  const pup = group(world);
  shape(pup, "#e49645", 0, 0.42, 0, 0.58, 0.62, 1, ball);
  shape(pup, "#f8ad51", 0, 0.9, 0.34, 0.72, 0.73, 0.7, ball);
  for (const side of [-1, 1]) {
    shape(pup, black, side * 0.15, 0.95, 0.66, 0.09, 0.13, 0.1, ball);
    shape(pup, "#cd6935", side * 0.22, 1.27, 0.3, 0.29, 0.41, 0.26, cone);
  }
  shape(pup, white, 0, 0.8, 0.65, 0.32, 0.2, 0.25, ball);
  const marker = group(world),
    bright = new T.MeshBasicMaterial({ color: 0xffce14 }),
    ring = new T.Mesh(new T.TorusGeometry(2.35, 0.14, 7, 36), bright);
  ring.rotation.x = Math.PI / 2;
  marker.add(ring);
  const arrow = new T.Mesh(cone, bright);
  arrow.scale.set(1.2, 1.2, 1.2);
  arrow.rotation.z = Math.PI;
  marker.add(arrow);
  const drops = new T.InstancedMesh(
      box,
      new T.MeshBasicMaterial({ color: 0xb9eaff }),
      180,
    ),
    dummy = new T.Matrix4();
  world.add(drops);
  const inputTurn = () =>
    Number(v.keys.has("KeyA")) - Number(v.keys.has("KeyD")) - v.x;
  let last = 0,
    raf = 0,
    uiTime = 0,
    auto = 1,
    width = 0,
    height = 0,
    slow = 0;
  function render(now: number) {
    raf = requestAnimationFrame(render);
    const ms = now - last;
    if (ms < (prefs.high ? 15 : 31)) return;
    last = now;
    updateAmbience(state().panel ? 0 : Math.abs(v.speed), g.ride);
    if (state().panel && uiTime) return;
    const dt = Math.min(0.09, ms / 1000);
    if (!state().panel) update(dt, terrain.blocked);
    if (ms > 55 && ++slow > 28) {
      auto = Math.max(0.58, auto - 0.1);
      slow = 0;
    }
    const w = Math.round(canvas.clientWidth * prefs.resolution * 0.01 * auto),
      h = Math.round(canvas.clientHeight * prefs.resolution * 0.01 * auto);
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const time = g.clock,
      i = g.ride,
      riding = i !== 7,
      bob = Math.sin(v.phase) * Math.min(1, Math.abs(v.speed) * 0.25),
      scale = vehicles[i]?.model.scale.x || 1,
      seat = riding ? (i === 0 ? 0.38 : 0.68 * scale) : 0,
      anim = Math.sin(v.anim * 4.8);
    player.position.set(g.x, g.y + 0.06 + Math.abs(bob) * 0.065, g.z);
    player.rotation.y = -g.face;
    player.rotation.z =
      (i === 0
        ? Math.max(-1, Math.min(1, inputTurn())) *
          Math.min(1, Math.abs(v.speed) * 0.1) *
          0.16
        : i === 3
          ? bob * 0.1
          : 0) + (v.quirk ? Math.sin(time * 14) * 0.08 : 0);
    shadow.visible = prefs.shadows;
    shadow.position.set(g.x, 0.065, g.z);
    body.person.position.y = seat + anim * 0.12 + Math.sin(time * 3) * 0.018;
    body.person.rotation.x = -anim * 0.17;
    parcel.visible = cargo();
    parcel.position.set(0, seat + 1.01, 0.54 + anim * 0.16);
    for (let s = 0; s < 2; s++) {
      body.legs[s].rotation.x = riding ? 0.65 : g.y ? 0.58 : bob * (s ? 1 : -1);
      body.arms[s].rotation.x =
        anim * 1.4 + (riding ? 1.1 : bob * (s ? -1 : 1));
    }
    vehicles.forEach(({ model, legs, wings, saddle }, index) => {
      model.visible = index === i;
      if (!model.visible) return;
      saddle.material = materials.get([gold, red, blue, white][mount().color])!;
      saddle.position.y = i === 0 ? 0.87 : 1.32;
      if (i === 0) {
        saddle.scale.set(0.89, 0.18, 1.36);
        saddle.position.z = 0.14;
      }
      legs.forEach(
        (leg, j) =>
          (leg.rotation.x = bob * (j === 1 || j === 2 ? 0.54 : -0.54)),
      );
      wings.forEach(
        (wing, j) =>
          (wing.rotation.z =
            (j ? -1 : 1) * (v.fly ? 0.25 + Math.sin(time * 9) * 0.52 : 1.12)),
      );
    });
    const dest = destination();
    marker.visible = !!active();
    marker.position.set(dest.x, 0.18, dest.z);
    arrow.position.y = 3.15 + Math.sin(time * 3) * 0.24;
    customers.person.visible = !!active() && g.step >= 2 && !stop();
    if (g.job !== tagJob) {
      tagJob = g.job;
      if (active()) custTag.set("📦 " + active().title);
    }
    barrier.visible = g.event === 3 || g.event === 4;
    barrier.rotation.y = g.event === 4 ? 1.57 : 0;
    barrier.scale.x = g.event === 4 ? 2 : 1;
    barrier.position.set(
      g.event === 4 ? 60 : 2.5,
      0.1,
      g.event === 4 ? -80 : -60,
    );
    pup.visible = g.job === 1 && g.step >= 2;
    pup.position.set(
      stop() ? dest.x : g.x + 1.4,
      0.14 + Math.abs(bob) * 0.22,
      stop() ? dest.z : g.z + 1,
    );
    customers.person.position.set(dest.x + 1.15, 0.08, dest.z);
    customers.person.rotation.y = Math.atan2(dest.x + 1.15 - g.x, dest.z - g.z);
    customers.arms[0].rotation.x = 2.3 + Math.sin(time * 5) * 0.4;
    staff.forEach(({ person, arms, tag }, j) => {
      const d = Math.hypot(person.position.x - g.x, person.position.z - g.z);
      person.visible = d < 42;
      if (!person.visible) return;
      tag.visible = d < 14;
      person.rotation.y = Math.atan2(
        person.position.x - g.x,
        person.position.z - g.z,
      );
      arms[1].rotation.x =
        d < 5
          ? 2.6 + 0.36 * Math.sin(time * 7)
          : 1 + 0.48 * Math.sin(time * 3 + j);
      arms[0].rotation.x = 0.85 - 0.48 * Math.sin(time * 3 + j);
    });
    people.forEach(({ person, legs }, j) => {
      const x = roads[(j + 3) % 7] + (j % 2 ? 5.55 : -5.55),
        z =
          ((time * (g.weather === 1 ? 2.3 : 1.25) + j * 33 + 120) % 240) - 120;
      person.visible = j < prefs.npcs && Math.hypot(g.x - x, g.z - z) < 48;
      if (!person.visible) return;
      person.position.set(x, 0.1, z);
      person.rotation.y = Math.PI;
      legs[0].rotation.x = Math.sin(time * 7) * 0.47;
      legs[1].rotation.x = -legs[0].rotation.x;
    });
    cars.forEach((car, j) => {
      const x = roads[j] + 2.5,
        z = 126 - ((time * 7 + 41 * j) % 250);
      car.visible =
        j < Math.min(5, prefs.npcs) && Math.hypot(x - g.x, z - g.z) < 63;
      car.position.set(x, 0.07, z);
      if (
        car.visible &&
        Math.abs(x - g.x) < 1.4 &&
        Math.abs(z - g.z) < 2.1 &&
        g.y < 1
      ) {
        v.speed *= 0.72;
        hurt();
      }
    });
    const day = 0.5 + 0.5 * Math.cos(((time - 55) * Math.PI) / 175);
    sky
      .set(["#77d5ff", "#829cae", "#d0e0df", "#a7c6ce"][g.weather])
      .multiplyScalar(0.105 + day * 0.895);
    world.fog!.color.copy(sky);
    (world.fog as T.Fog).far = g.weather === 2 ? 68 : 156;
    sun.intensity = 0.17 + day * (g.weather ? 1 : 2);
    light.intensity = 0.79 + day * 1.1;
    drops.visible = g.weather === 1 && prefs.effects;
    if (drops.visible) {
      for (let j = 0; j < 180; j++) {
        dummy
          .makeScale(0.024, 0.44, 0.024)
          .setPosition(
            g.x + Math.sin(j * 61) * 10,
            14 - ((j * 5.32 + time * 17) % 14) + g.y,
            g.z + Math.sin(j * 8) * 10,
          );
        drops.setMatrixAt(j, dummy);
      }
      drops.instanceMatrix.needsUpdate = true;
    }
    const target = 1.31 + seat + g.y;
    let zoom = v.zoom;
    for (let d = 1; d < v.zoom; d += 0.4)
      if (
        terrain.blocked(
          g.x - Math.sin(g.yaw) * d,
          g.z + Math.cos(g.yaw) * d,
          target + d * v.pitch,
        )
      ) {
        zoom = Math.max(1.5, d - 0.45);
        break;
      }
    camera.position.set(
      g.x - Math.sin(g.yaw) * zoom,
      target + zoom * v.pitch + 0.55,
      g.z + Math.cos(g.yaw) * zoom,
    );
    camera.lookAt(g.x, target, g.z);
    terrain.lod();
    renderer.render(world, camera);
    if (now - uiTime > 110) {
      uiTime = now;
      refresh();
    }
  }
  function proof() {
    renderer.render(world, camera);
    const copy = document.createElement("canvas");
    copy.width = 480;
    copy.height = 270;
    copy.getContext("2d")!.drawImage(canvas, 0, 0, 480, 270);
    patch({ proof: copy.toDataURL("image/jpeg", 0.7) });
  }
  window.addEventListener("proof", proof);
  const timer = setInterval(() => save(false), 3500),
    cloud = setInterval(() => save(true), 30000),
    hide = () => save(true);
  window.addEventListener("pagehide", hide);
  render(performance.now());
  return () => {
    cancelAnimationFrame(raf);
    clearInterval(timer);
    clearInterval(cloud);
    window.removeEventListener("proof", proof);
    window.removeEventListener("pagehide", hide);
    world.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
        if (obj instanceof T.InstancedMesh) obj.dispose();
      }
    });
    renderer.dispose();
  };
}
