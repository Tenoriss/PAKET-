// Throwaway verifier: bundles src/game.ts + src/world.ts for Node, then checks
// every real delivery point (read straight from the code) for collisions,
// roads and world edges. Also asserts the three cabin centres are solid.
import { build } from "esbuild";
import { writeFileSync } from "fs";

const banner = `
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
globalThis.matchMedia = () => ({ matches: false });
const ctx = new Proxy({}, { get: (t, k) => (k === "canvas" ? { width: 0, height: 0 } : () => {}) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, toDataURL: () => "" }) };
`;

const out = await build({
  stdin: {
    contents: `export { buildWorld } from "./src/world"; export { jobs, spawn, hub } from "./src/game";`,
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  target: "node18",
  define: { "import.meta.env": "{}" },
  banner: { js: banner },
  logLevel: "error",
});
writeFileSync("/tmp/world-check.mjs", out.outputFiles[0].text);
const { buildWorld, jobs, spawn, hub } = await import("/tmp/world-check.mjs");
const T = await import("three");

const w = buildWorld(new T.Scene());
const roads = [-120, -80, -40, 0, 40, 80, 120];
const points = [
  ["spawn (home)", spawn.x, spawn.z],
  ["hub (gudang)", hub.x, hub.z],
  ...jobs.map((j) => [`job${j.id} ${j.title}`, j.x, j.z]),
  // The customer NPC model stands 1.15 m east of the marker.
  ...jobs.map((j) => [`job${j.id} ${j.title} [NPC]`, j.x + 1.15, j.z]),
  // Cabin centres must be solid → proves the three houses were built.
  ["cabin A solid", 89, -88, true],
  ["cabin B solid", 132, -135, true],
  ["cabin C solid", 24, -133, true],
];

let bad = 0;
for (const [n, x, z, mustBlock] of points) {
  const blocked = w.blocked(x, z, 0);
  const onRoad = roads.some((r) => Math.abs(x - r) <= 5 || Math.abs(z - r) <= 5);
  const outside = Math.abs(x) > 134 || Math.abs(z) > 134;
  const ok = mustBlock ? blocked : !blocked && !onRoad && !outside;
  if (!ok) bad++;
  console.log(
    `${ok ? "OK  " : "FAIL"} ${n.padEnd(32)} (${x.toFixed(2)}, ${z.toFixed(2)})` +
      (mustBlock ? ` solid=${blocked}` : "") +
      (!mustBlock && blocked ? "  blocked-by-building" : "") +
      (!mustBlock && onRoad ? "  ON-ROAD" : "") +
      (!mustBlock && outside ? "  OUT-OF-BOUNDS" : ""),
  );
}

// Every spot's sign: 5 m NW — must end up either on a post or over a roof.
console.log("\nsigns:");
for (const [n, x, z] of [
  ["Home", spawn.x, spawn.z],
  ["Sorting Center", hub.x, hub.z],
  ...jobs.map((j) => [j.title, j.x, j.z]),
]) {
  const lx = x - 5,
    lz = z - 5,
    over = w.bounds.find(
      (b) => Math.abs(lx - b[0]) < b[2] && Math.abs(lz - b[1]) < b[3] && b[4] > 3,
    );
  console.log(
    `  ${n.padEnd(24)} (${lx}, ${lz}) → y=${over ? over[4] + 2.5 : 5.5}` +
      (over ? ` above ${over[4]}-high wall` : " on post"),
  );
}

console.log(`\npoints: ${points.length} | failures: ${bad}`);
process.exit(bad ? 1 : 0);
