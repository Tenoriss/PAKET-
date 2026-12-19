import * as T from "three";
import { g, jobs, roads, hub, spawn, prefs } from "./game";
export function buildWorld(scene: T.Scene) {
  const shapes = [
      new T.BoxGeometry(),
      new T.IcosahedronGeometry(0.57, 0),
      new T.CylinderGeometry(0.5, 0.5, 1, 9),
      new T.ConeGeometry(0.71, 1, 4, 1, false, Math.PI / 4),
      new T.ConeGeometry(0.54, 1, 7),
    ],
    mat = new T.MeshLambertMaterial({ flatShading: true }),
    parts = new Map<string, [T.Matrix4, T.Color][]>(),
    temp = new T.Object3D(),
    bounds: number[][] = [],
    chunks: T.InstancedMesh[] = [];
  let seed = 73;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function add(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    s = 0,
    detail = false,
  ) {
    const key =
      s + (detail ? `:${Math.round(x / 40)}:${Math.round(z / 40)}` : "");
    if (!parts.has(key)) parts.set(key, []);
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    parts.get(key)!.push([temp.matrix.clone(), new T.Color(c)]);
  }
  const white = "#fff5d9",
    dark = "#284264",
    grey = "#a7b7bd",
    sun = "#ffc536",
    red = "#ee5437",
    wood = "#9f5730",
    glass = "#47aed3",
    leaf = ["#50ac4f", "#91ce43", "#209c70", "#63c248"],
    paint = [white, "#ffd185", "#ffa988", "#8ddad0", "#c3e6ed", "#ffebad"];
  add(0, -0.36, 0, 440, 0.6, 440, "#90cf54");
  for (let i = 0; i < 90; i++) {
    const a = i * 0.95,
      x = Math.cos(a) * 215,
      z = Math.sin(a) * 215;
    add(x, 4, z, 100, 35 + random() * 85, 85, i % 2 ? "#58aca0" : "#449b98", 1);
    add(x * 0.82, 2, z * 0.82, 68, 20 + random() * 25, 70, "#6abb56", 1);
    add(x * 0.65, 30 + random() * 24, z * 0.65, 46, 9, 26, "#fffefa", 1);
  }
  for (const n of roads) {
    const rural = n > 0;
    add(n, -0.04, 0, 10, 0.12, 282, rural ? "#e4ae69" : "#677389");
    add(0, -0.045, n, 282, 0.118, 10, "#677389");
    add(81, -0.035, n, 120, 0.12, 10, "#e4ae69");
    for (let j = -138; j <= 138; j += 5) {
      if (Math.abs(j - Math.round(j / 40) * 40) < 6) continue;
      if (!rural) add(n, 0.032, j, 0.16, 0.02, 2.4, white);
      if (j < 20) add(j, 0.032, n, 2.4, 0.02, 0.16, white);
      if (j % 20 === -18 || j % 20 === 2) {
        add(n + 5, 0.3, j, 0.3, 0.6, 0.3, white);
      }
    }
    for (const m of roads) {
      if (n > 0) continue;
      for (let i = -3; i <= 3; i++)
        add(n + i, 0.032, m - 6, 0.55, 0.02, 2, white, 0, true);
      add(n + 5, 1.9, m - 5, 0.16, 3.8, 0.16, dark, 2);
      add(n + 5, 3.5, m - 5, 0.55, 1.4, 0.5, dark);
      for (let i = 0; i < 3; i++)
        add(
          n + 5,
          3.95 - i * 0.44,
          m - 4.72,
          0.35,
          0.35,
          0.12,
          [red, sun, "#38ff99"][i],
          1,
          true,
        );
    }
  }
  // Remote homes for the three wilderness deliveries (jobs 5, 6, 7): the
  // customer stands on the doorstep instead of in the middle of the road.
  const cabins: number[][] = [
    [89, -88],
    [132, -135],
    [24, -133],
  ];
  const atCabin = (x: number, z: number) =>
    cabins.some((c) => Math.abs(x - c[0]) < 7 && Math.abs(z - c[1]) < 6);
  function tree(x: number, z: number, pine = false) {
    if (atCabin(x, z)) return;
    const h = 3 + random() * 4;
    add(x, h * 0.35, z, 0.55, h * 0.7, 0.55, wood, 2);
    add(
      x,
      h * 0.73,
      z,
      h * 0.75,
      h * (pine ? 1.3 : 0.85),
      h * 0.75,
      leaf[Math.floor(random() * 4)],
      pine ? 4 : 1,
    );
    add(
      x + 0.52,
      h,
      z,
      h * 0.59,
      h * 0.65,
      h * 0.59,
      pine ? "#3caf64" : "#9cdb41",
      pine ? 4 : 1,
    );
    add(x, 0.032, z, 3, 0.012, 3, "#70b346", 2, true);
    bounds.push([x, z, 0.55, 0.55, 1.2]);
  }
  function house(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tower = false,
    shop = false,
  ) {
    const color = paint[Math.floor(random() * 6)],
      accent = [red, sun, "#1aaba4", "#4082d0"][Math.floor(random() * 4)];
    bounds.push([x, z, w / 2 + 0.5, d / 2 + 0.5, h + 2]);
    add(x, h / 2, z, w, h, d, color);
    add(x, 0.28, z, w + 0.3, 0.56, d + 0.3, grey);
    add(x, h, z, w + 0.75, 0.55, d + 0.75, white);
    if (!tower && !shop) add(x, h + 1.45, z, w + 1.6, 3, d + 1.6, "#dc603f", 3);
    else {
      add(x, h + 0.35, z, w + 0.4, 0.38, d + 0.4, accent);
      add(x - 1, h + 1, z, 3, 1.4, 2, grey);
    }
    for (const side of [-1, 1]) {
      add(x, 1.5, z + (side * d) / 2, 2.1, 3, 0.15, dark);
      for (let l = 1.9; l < h - 0.45; l += 3.4) {
        for (const s of [-1, 1]) {
          add(
            x + s * w * 0.31,
            l,
            z + (side * d) / 2,
            w * 0.22,
            1.63,
            0.17,
            glass,
            0,
            true,
          );
          add(
            x + s * w * 0.31,
            l - 0.86,
            z + (side * d) / 2,
            w * 0.26,
            0.18,
            0.5,
            white,
            0,
            true,
          );
          add(
            x + (side * w) / 2,
            l,
            z + s * d * 0.26,
            0.2,
            1.7,
            d * 0.36,
            glass,
            0,
            true,
          );
        }
        if (tower) add(x, l + 1.25, z, w + 0.3, 0.25, d + 0.35, white, 0, true);
      }
      if (shop || tower)
        for (let t = 0; t < 11; t++)
          add(
            x + ((t - 5) * w) / 11,
            3.36,
            z + side * (d / 2 + 0.78),
            w / 11 + 0.01,
            0.48,
            1.7,
            t % 2 ? white : accent,
            0,
            true,
          );
    }
  }
  for (let x = -100; x <= 100; x += 40)
    for (let z = -100; z <= 100; z += 40) {
      if (x < 20) {
        add(x, 0.02, z, 29, 0.18, 29, "#d9d8c9");
        for (const dx of [-7, 7])
          for (const dz of [-7, 7]) {
            if (
              (x === -20 && z === -20) ||
              (x === -60 && z === 100) ||
              (x === -20 && z === 60) ||
              (x === -20 && z === -60 && dz === 7)
            )
              continue;
            const tall = z < 20 && random() > 0.38;
            house(
              x + dx,
              z + dz,
              11,
              tall ? 10 + Math.floor(random() * 6) * 3.4 : 5,
              10,
              tall,
              z < 20 || random() > 0.7,
            );
          }
        if (x === -20 && z === -20) {
          house(-19, -17, 23, 7, 17, false, true);
          for (let i = 0; i < 8; i++) {
            add(-10 - i * 1.6, 0.8, -6.8, 1.4, 1.5, 1.4, "#cb853f");
            add(-10 - i * 1.6, 0.8, -6.8, 0.24, 1.55, 1.44, "#ffe0a4");
          }
        }
        for (let i = -12; i < 14; i += 8) tree(x + i, z + 14);
      } else if (z >= 0) {
        house(x - 7, z - 7, 10, 5, 9);
        if (z === 20) house(x - 6, z + 10, 10, 4, 8, false, true);
        for (let j = 0; j < 9; j++)
          add(
            x + 3 + j * 1.35,
            0.04,
            z,
            1.15,
            0.2,
            25,
            j % 2 ? "#a5d638" : "#b9dc4a",
          );
        for (let j = -13; j < 14; j += 3) {
          add(x + 1, 0.55, z + j, 0.2, 1.1, 0.2, wood);
          add(x + 1, 0.84, z + j, 0.12, 0.16, 3, white);
        }
        for (let i = 0; i < 5; i++)
          tree(x - 13 + random() * 11, z + (z === 20 ? 0 : 10));
      } else {
        for (let i = 0; i < 28; i++)
          tree(x - 14 + random() * 28, z - 14 + random() * 28, true);
        add(x, 0, z, 17, 10, 18, "#658e62", 1);
        bounds.push([x, z, 6, 6, 5]);
      }
      for (let i = 0; i < 32; i++) {
        const a = x - 14 + random() * 28,
          b = z + 15 + random();
        add(a, 0.25, b, 0.32, 0.52, 0.32, leaf[i % 4], 1, true);
        if (i % 3 === 0)
          add(a, 0.57, b, 0.32, 0.32, 0.32, i % 2 ? sun : "#fc7194", 1, true);
      }
    }
  // Color-coded freight bays, a canopied rest area and two produce markets.
  house(-60, 100, 26, 8, 21, false, true);
  for (let k = 0; k < 4; k++) {
    const x = -69 + 6 * k;
    add(x, 2, 110.8, 4.6, 4, 0.44, dark);
    add(x, 4.1, 111, 4.9, 0.35, 0.6, k % 2 ? red : sun);
    for (let n = 0; n < 3; n++) {
      add(x - 1.5 + n * 1.47, 0.83, 112.5, 1.4, 1.58, 1.5, wood);
      add(x - 1.5 + n * 1.47, 0.83, 112.5, 0.22, 1.6, 1.51, sun);
    }
  }
  house(-28, 60, 10, 4, 19, false, true);
  add(-14, 5, 60, 14, 0.65, 22, red);
  add(-14, 5.44, 60, 14, 0.32, 22, sun);
  for (const z of [53, 60, 67]) {
    add(-14, 2.4, z, 0.66, 4.8, 0.66, grey);
    add(-12, 1.3, z, 1.2, 2.45, 1.55, red);
    add(-11.38, 1.78, z, 0.08, 0.65, 1.22, dark);
    add(-11.3, 1.78, z, 0.09, 0.25, 0.88, white);
    bounds.push([-12, z, 1.12, 1.28, 2.6]);
  }
  for (const [a, b] of [
    [-12, -49],
    [-22, -49],
    [129, 35],
    [129, 45],
  ]) {
    add(a, 0.7, b, 6, 1.4, 2.5, wood);
    bounds.push([a, b, 3.4, 1.69, 2.2]);
    for (let k = 0; k < 11; k++) {
      add(a - 3 + k * 0.6, 3.6, b, 0.62, 0.58, 4, k % 2 ? red : white);
      for (let n = 0; n < 3; n++)
        add(
          a - 2.75 + k * 0.54,
          1.58,
          b - 0.7 + n * 0.69,
          0.6,
          0.64,
          0.64,
          [sun, red, leaf[0]][Math.floor(k / 4)],
          1,
          true,
        );
    }
    for (const sign of [-1, 1])
      add(a + sign * 2.7, 2.5, b, 0.15, 2.1, 0.16, dark);
  }
  for (let z = -128; z < 137; z += 10) {
    add(-134, 0.02, z, 10, 0.15, 10.03, "#5e7186");
    add(-134, 0.11, z, 0.19, 0.03, 5, white);
    for (const x of [-139, -129]) add(x, 0.3, z, 0.3, 0.63, 10.1, grey);
  }
  for (const z of [-120, -80, -40, 0, 40, 80, 120]) {
    add(-127, 0.025, z, 5, 0.12, 10, "#5e7186");
    for (let n = -4; n <= 4; n += 2) {
      add(60 + n, 1, z + 5, 0.25, 1.8, 0.25, wood);
      add(60 + n, 1, z - 5, 0.25, 1.8, 0.25, wood);
    }
  }
  for (let n = 0; n < 14; n++) {
    add(
      62 + random() * 42,
      0,
      -131 - random() * 5,
      22,
      15 + random() * 33,
      21,
      "#508677",
      1,
    );
    add(119 + random() * 12, 0, -108 + random() * 10, 7, 5, 7, grey, 1);
  }
  add(60, 0.16, 0, 7, 0.18, 280, "#39c6e7");
  add(60, 5, -137, 8, 11, 2, "#9be7fa");
  for (const z of roads) {
    for (let i = -5; i <= 5; i++) add(60 + i, 0.22, z, 0.95, 0.23, 10, wood);
    for (const s of [-1, 1]) add(60, 0.8, z + s * 5, 11, 0.9, 0.22, "#da9342");
  }
  for (const x of [108, 114, 120, 126]) {
    add(x, 3, -130, 2, 6, 2, grey);
    add(x, 6, -130, 3, 0.65, 3, white);
  }
  add(117, 7, -130, 21, 1.4, 3, grey);
  add(40, 1, -134, 20, 19, 16, "#6d8684", 1);
  add(40, 1, -128, 9, 10, 8, "#243854", 1);
  const labels: T.Sprite[] = [];
  for (const p of [
    { x: spawn.x, z: spawn.z, place: "Home" },
    hub,
    ...jobs,
    { x: -7, z: 60, place: "Fuel • Rest Stop" },
    { x: -10, z: -4, place: "PAKET!" },
  ]) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 84;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#153459";
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 84, 20);
    ctx.fill();
    ctx.fillStyle = "#fff6ba";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.place, 256, 58, 485);
    const sprite = new T.Sprite(
      new T.SpriteMaterial({ map: new T.CanvasTexture(c) }),
    );
    sprite.scale.set(7, 1.15, 1);
    // The sign hangs 5m north-west of the spot — if that lands inside a tall
    // building, lift it above the roof instead of hiding it in the wall.
    const lx = p.x - 5,
      lz = p.z - 5,
      over = bounds.find(
        (b) =>
          Math.abs(lx - b[0]) < b[2] &&
          Math.abs(lz - b[1]) < b[3] &&
          b[4] > 3,
      ),
      ly = over ? over[4] + 2.5 : 5.5;
    sprite.position.set(lx, ly, lz);
    scene.add(sprite);
    labels.push(sprite);
    if (!over) add(lx, 2.5, lz, 0.18, 5, 0.18, dark, 2);
  }
  for (const [cx, cz] of cabins) house(cx, cz, 6, 4, 5);
  for (const [key, data] of parts) {
    const [s, x, z] = key.split(":").map(Number),
      mesh = new T.InstancedMesh(shapes[s], mat, data.length);
    data.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    if (x !== undefined) {
      chunks.push(mesh);
      mesh.userData = { x: x * 40, z: z * 40 };
    }
    scene.add(mesh);
  }
  function blocked(x: number, z: number, y = g.y) {
    return (
      (y < 1.1 &&
        ((g.event === 3 && x > 0 && x < 5 && Math.abs(z + 60) < 1.6) ||
          (g.event === 4 && Math.abs(x - 60) < 1.3 && Math.abs(z + 80) < 5))) ||
      Math.abs(x) > 138 ||
      Math.abs(z) > 138 ||
      (y < 0.3 &&
        Math.abs(x - 60) < 3.5 &&
        Math.abs(z - Math.round(z / 40) * 40) > 5) ||
      bounds.some(
        (b) =>
          Math.abs(x - b[0]) < b[2] && Math.abs(z - b[1]) < b[3] && y < b[4],
      )
    );
  }
  return {
    blocked,
    bounds,
    lod() {
      for (const m of chunks)
        m.visible =
          Math.hypot(g.x - m.userData.x, g.z - m.userData.z) <
          (prefs.high ? 100 : 65);
      for (const m of labels)
        m.visible = Math.hypot(g.x - m.position.x, g.z - m.position.z) < 50;
    },
  };
}
