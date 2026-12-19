import { create } from "zustand";
import { load, persist, configured, signOut } from "./profiles";
export const rides = [
    "Motorcycle",
    "Horse",
    "Dog",
    "Pig",
    "Elephant",
    "Dinosaur",
    "Dragon",
    "On foot",
  ],
  icons = ["🛵", "🐴", "🐶", "🐷", "🐘", "🦖", "🐲", "👟"],
  speeds = [14, 12, 10, 9, 7, 13, 16, 5],
  caps = [15, 23, 5, 12, 90, 65, 30, 8],
  skills = [
    "Turbo horn",
    "Gallop",
    "Sniff & dash",
    "Mud slide",
    "Trunk lift",
    "Stomp",
    "Flight",
    "Sprint",
  ],
  ranks = [
    "Rookie Courier",
    "Local Courier",
    "Professional Rider",
    "Delivery Supervisor",
    "Logistics Founder",
    "Logistics Empire",
  ];
export const jobs = [
  [
    "Market muffins",
    "Standard",
    "Mira",
    "Sunrise Market",
    -12,
    -52,
    3,
    130,
    85,
    "Thank you! Just in time for second breakfast.",
  ],
  [
    "Rescue biscuits",
    "Special",
    "Rio",
    "Paw Rescue",
    -53,
    -20,
    2,
    120,
    115,
    "That lost pup followed your biscuits home. Will you adopt him?",
    2,
  ],
  [
    "Stable supplies",
    "Remote",
    "Ayu",
    "Green Stables",
    93,
    21,
    11,
    150,
    155,
    "Thanks for the brushes! Our fastest horse likes you.",
    1,
  ],
  [
    "Seeds of speed",
    "Express",
    "Budi",
    "Rice Farm",
    93,
    101,
    4,
    48,
    180,
    "Our pig won the race to the seed shed. Take him on your next run!",
    3,
  ],
  [
    "Tea for two",
    "Cash on delivery",
    "Lin",
    "Lotus Apartments",
    -93,
    -60,
    4,
    100,
    150,
    "Here’s the cash. Did I order tea or a teapot?",
  ],
  [
    "Crystal orchids",
    "Fragile",
    "Nia",
    "Wildlife Sanctuary",
    94,
    -88,
    7,
    160,
    230,
    "Our gentle giant approves of your careful hands.",
    4,
  ],
  [
    "Fossil expedition",
    "Oversized",
    "Dr. Jaya",
    "Ancient Ruins",
    132,
    -130,
    60,
    180,
    340,
    "You brought the missing bone! Wait ... that one’s alive!",
    5,
  ],
  [
    "The humming egg",
    "Mystery",
    "Sari",
    "Hidden Cave",
    24,
    -128,
    25,
    130,
    390,
    "An egg from the cave! Warm it at the station, then feed the hatchling twice.",
    6,
  ],
  [
    "Cloud mail",
    "Aerial",
    "Kai",
    "Sky Lookout",
    -107,
    100,
    20,
    85,
    500,
    "A letter from above! I thought it would come by pigeon.",
  ],
  [
    "Printer panic",
    "Express",
    "Agus",
    "Cobalt Offices",
    -107,
    -100,
    8,
    38,
    220,
    "Perfect! Now we just need paper.",
  ],
  [
    "Spare parts",
    "Oversized",
    "Rani",
    "South Depot",
    -93,
    100,
    85,
    130,
    330,
    "Our conveyor can finally convey again!",
  ],
  [
    "Festival lanterns",
    "Fragile",
    "Siti",
    "Village Square",
    129,
    32,
    5,
    115,
    190,
    "Come back tonight for the show.",
  ],
].map(([title, type, npc, place, x, z, kg, time, pay, line, unlock], id) => ({
  title: String(title),
  type: String(type),
  npc: String(npc),
  place: String(place),
  x: +x!,
  z: +z!,
  kg: +kg!,
  time: +time!,
  pay: +pay!,
  line: String(line),
  unlock: Number(unlock) || 0,
  id,
}));
// Courier's house — every shift starts here: open the order list, then ride
// out to the Sorting Center (the gudang) to collect the parcel.
export const spawn = { x: -53, z: 60, yaw: Math.PI / 2 };
export const defaults = {
  mode: matchMedia("(pointer:coarse)").matches ? 1 : 0,
  music: 0,
  sound: 40,
  mute: false,
  resolution: 80,
  shadows: true,
  npcs: 8,
  effects: true,
  high: false,
  sensitivity: 100,
};
export const prefs: typeof defaults = {
  ...defaults,
  ...JSON.parse(localStorage.getItem("paket-prefs") || "{}"),
};
export function fresh(demo = false) {
  return {
    demo,
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    face: spawn.yaw,
    y: 0,
    clock: 0,
    checkpoint: false,
    event: 0,
    eventTime: 0,
    weather: 0,
    cash: 100,
    xp: 0,
    rep: 0,
    job: -1,
    step: 0,
    left: 0,
    damage: 0,
    flown: false,
    ride: 0,
    last: 0,
    delivered: 0,
    late: 0,
    failed: 0,
    history: [] as string[],
    mounts: rides.map((name, i) => ({
      name,
      owned: i === 0 || i === 7 || (demo && i === 1),
      bond: 0,
      training: 0,
      color: 0,
      energy: 100,
    })),
    egg: 0,
    staff: 0,
    fleet: 0,
    hubs: 0,
    sort: 0,
    shift: true,
    volume: 0,
    revenue: 0,
    spent: 0,
    condition: 100,
    updated: 0,
  };
}
export let g = fresh();
export const ui = create(() => ({
  screen: "Home",
  panel: "",
  tick: 0,
  message: "",
  identity: "Guest",
  link: "",
  qr: "",
  pin: "",
  reward: "",
  proof: "",
  back: "",
  selected: 0,
}));
export const patch = ui.setState,
  state = ui.getState,
  refresh = () => patch((s) => ({ tick: s.tick + 1 }));
let msgTimer = 0;
export function tell(message: string) {
  clearTimeout(msgTimer);
  patch({ message });
  msgTimer = window.setTimeout(() => patch({ message: "" }), 3600);
}
export function openPanel(panel: string, back = "") {
  patch({ panel, back });
  clearInput();
}
export const rank = () => Math.min(5, Math.floor(g.xp / 200)),
  active = () => jobs[g.job],
  mount = () => g.mounts[g.ride],
  cargo = () => g.step >= 1 && g.step < 3,
  region = (x = g.x, z = g.z) =>
    x > 20
      ? z < -20
        ? "Wilderness"
        : "Green Village"
      : z > 20
        ? "Suburban District"
        : "Metro City";
export const checkpoints: Record<
  number,
  { x: number; z: number; place: string; task: string; hint: string }
> = {
  1: {
    x: -20,
    z: 0,
    place: "Lost pup",
    task: "Call the puppy",
    hint: "Shake the biscuit box. A little corgi will follow you to Rio at Paw Rescue.",
  },
  2: {
    x: 40,
    z: 0,
    place: "Bridge paddock",
    task: "Pack hay",
    hint: "Ayu needs fresh hay at Green Stables. Tie the bundle to your saddle.",
  },
  3: {
    x: 80,
    z: 40,
    place: "Farm gate",
    task: "Stamp race card",
    hint: "Race the farm pig to the finish! Save 15 seconds on the clock for a 50 coin bonus.",
  },
  5: {
    x: 40,
    z: -40,
    place: "Ranger post",
    task: "Check the seal",
    hint: "The sanctuary accepts sealed cargo only. Inspect the orchids before meeting the herd.",
  },
  6: {
    x: 120,
    z: -80,
    place: "Fossil dig",
    task: "Recover tooth",
    hint: "A tooth rolled off the expedition truck! Pack it with the bones for Dr. Jaya.",
  },
  7: {
    x: 40,
    z: -130,
    place: "Egg chamber",
    task: "Find hidden egg",
    hint: "The parcel is humming in tune with a glowing egg. Take it to Sari outside the cave.",
  },
};
export const stop = () =>
  g.step === 2 && g.checkpoint ? checkpoints[g.job] : undefined;
export function completeStop() {
  if (!stop() || distance() > 5) return;
  g.checkpoint = false;
  openPanel("");
  tell("Next stop • " + active().place);
  tone(930, 0.3);
  save();
}
// The gudang: front of the PAKET! depot (off the road, crates on the dock).
export const hub = { x: -28, z: -7, place: "Sorting Center" },
  destination = () => stop() || (g.step >= 2 && active() ? active() : hub),
  distance = (p: { x: number; z: number } = destination()) =>
    Math.hypot(g.x - p.x, g.z - p.z),
  roads = [-120, -80, -40, 0, 40, 80, 120];
export const locals = [
  {
    x: -6,
    z: -7,
    name: "Adi • Dispatch",
    line: "The timer starts after scanning. Keep fragile cargo away from passing cars!",
    color: "#2971ba",
  },
  {
    x: -12,
    z: -51,
    name: "Rina • Market",
    line: "Fresh fruit today! The nearest farm is across the bridge to the east.",
    color: "#e64831",
  },
  {
    x: 125,
    z: 35,
    name: "Dewi • Farmer",
    line: "The pig loves racing through puddles. Try a sprint in the rain!",
    color: "#ffb92d",
  },
  {
    x: -9,
    z: 60,
    name: "Joko • Fuel stop",
    line: "Free energy and repairs for Kirana couriers. Safe travels!",
    color: "#208585",
  },
  {
    x: -79,
    z: 114,
    name: "Erik • Freight",
    line: "The strongest elephant can haul ninety kilos. Leave the big crates to us.",
    color: "#824dd6",
  },
  {
    x: -87,
    z: -44,
    name: "Lina • Office",
    line: "Office dispatch opens at 600 XP. Buy a vehicle for every extra driver.",
    color: "#5596ba",
  },
];
export const nearby = () => locals.find((a) => distance(a) < 3.8);
export const objective = () =>
  !active()
    ? "Choose a delivery"
    : stop()?.task ||
      [
        "Pick up parcel",
        "Scan barcode",
        "Hand over parcel",
        "Collect payment",
        "Capture proof",
      ][g.step];
export const available = (id: number) =>
  g.demo
    ? [0, 1, 2].includes(id)
    : id < 4 ||
      (id === 4 && rank() > 0) ||
      (id === 5 && rank() > 0) ||
      (id === 6 && g.mounts[4].owned) ||
      (id === 7 && g.mounts[5].owned) ||
      (id === 8 && g.mounts[6].owned) ||
      (id > 8 && rank() >= 2);
export const fits = (i: number) =>
  !active() ||
  (caps[i] >= active().kg &&
    (g.job !== 8 || i === 6) &&
    (g.job !== 2 || i !== 7));
export const input = {
  keys: new Set<string>(),
  x: 0,
  y: 0,
  zoom: 6,
  pitch: 0.33,
  speed: 0,
  vy: 0,
  boost: 0,
  cool: 0,
  lookHold: 0,
  fly: false,
  anim: 0,
  phase: 0,
  landing: 0,
  quirk: 0,
  traffic: 0,
};
export function clearInput() {
  input.keys.clear();
  input.x = input.y = 0;
}
let audio: AudioContext | undefined;
export function tone(hz = 640, len = 0.09, music = false) {
  if (
    prefs.mute ||
    !(music ? prefs.music : prefs.sound) ||
    !window.AudioContext
  )
    return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.type = music ? "sine" : "triangle";
  o.frequency.value = hz;
  v.gain.setValueAtTime((music ? prefs.music : prefs.sound) * 0.001, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(t + len);
}
export function save(cloud = false) {
  if (state().screen === "Game") persist(g, cloud, tell);
}
let loading = false;
export async function start(mode: string) {
  if (loading) return;
  loading = true;
  try {
    if (mode === "Google" && !configured) {
      openPanel("Google sign-in", state().panel);
      return;
    }
    const { profile, identity } = await load(
      mode,
      state().screen === "Game" && !g.demo ? g : undefined,
    );
    g = profile ? Object.assign(fresh(), profile) : fresh(mode === "Demo");
    Object.assign(input, {
      speed: 0,
      vy: 0,
      boost: 0,
      cool: 0,
      fly: false,
      phase: 0,
    });
    // A shift starts at home: with no order accepted you wake up at your house.
    if (!active())
      Object.assign(g, {
        x: spawn.x,
        z: spawn.z,
        yaw: spawn.yaw,
        face: spawn.yaw,
        y: 0,
      });
    if (g.y > 0 && g.ride === 6) input.fly = true;
    else g.y = 0;
    clearInput();
    patch({
      screen: "Game",
      identity,
      panel: active() ? "" : "Dispatch",
      selected: g.ride,
      back: "",
      message: "",
      proof: "",
    });
    save(true);
  } catch (e) {
    tell("Could not open profile: " + String(e).slice(0, 100));
  } finally {
    loading = false;
  }
}
export async function home() {
  save(true);
  loading = true;
  patch({ screen: "Home", panel: "", identity: "Guest", proof: "" });
  try {
    await signOut();
  } catch {
    tell("Sign out failed • check network");
  } finally {
    loading = false;
  }
}
export function spend(n: number) {
  if (g.cash < n) {
    tell("Not enough coins");
    return false;
  }
  g.cash -= n;
  g.spent += n;
  refresh();
  return true;
}
export function switchRide(i: number) {
  if (g.y > 0.2) return tell("Land first");
  if (!g.mounts[i].owned) return;
  if (cargo() && !fits(i)) return tell("Choose a ride suited to this cargo");
  if (i !== 7) g.last = i;
  g.ride = i;
  input.fly = false;
  input.speed = input.boost = 0;
  input.anim = 0.55;
  openPanel("");
  tell(`${icons[i]} ${mount().name} • ${skills[i]}`);
  save();
}
function assign(id: number) {
  g.job = id;
  g.checkpoint =
    !!checkpoints[id] && !g.mounts[jobs[id].unlock].owned && !g.egg;
  g.step = g.damage = 0;
  g.flown = false;
  g.left = jobs[id].time + g.sort * 10;
}
export function accept(id: number) {
  if (active() || !available(id)) return;
  assign(id);
  openPanel("");
  tell("Order accepted • Collect the parcel at the Sorting Center");
  save();
}
export function cancel() {
  if (!active()) return;
  g.failed++;
  g.job = -1;
  g.step = 0;
  openPanel("Dispatch");
  save();
}
export function finish() {
  const j = active();
  if (!j || g.step !== 4 || distance() > 5) return;
  const stars = Math.max(1, 5 - (g.left < 0 ? 2 : 0) - g.damage),
    pay = Math.round(
      j.pay * (0.5 + stars * 0.1) +
        (stars === 5 ? 25 : 0) +
        (j.id === 3 && g.left >= 15 ? 50 : 0) +
        (g.event === 1 && j.type === "Express" ? 80 : 0),
    ),
    unlock = j.unlock && !g.mounts[j.unlock].owned && !g.egg;
  g.cash += pay;
  g.rep += stars;
  g.xp += 100;
  g.delivered++;
  if (g.left < 0) g.late++;
  mount().bond += 8;
  g.history.unshift(
    `${j.title} • ${stars}★ • ${pay} coins • ${Math.ceil(j.time + g.sort * 10 - g.left)}s`,
  );
  g.history.length = Math.min(60, g.history.length);
  if (unlock) {
    if (j.unlock === 6) g.egg = 1;
    else g.mounts[j.unlock].owned = true;
  }
  g.job = -1;
  g.step = 0;
  g.checkpoint = false;
  // The delivered order is gone from the shift — hand over the next one
  // straight away so the player rides straight back out to the gudang.
  const pool = jobs.filter((n) => available(n.id)),
    next =
      !g.demo || g.delivered < 3
        ? pool.find((n) => n.id > j.id) ??
          pool.find((n) => n.id !== j.id) ??
          pool[0]
        : undefined;
  if (next) assign(next.id);
  patch({
    reward: `${stars}★  +${pay} coins  +100 XP  +${stars} rep${unlock ? " • " + (j.unlock === 6 ? "Dragon egg found!" : icons[j.unlock] + " " + rides[j.unlock] + " unlocked!") : ""}${next ? " • Next: " + next.title : ""}`,
    selected: unlock ? j.unlock : g.ride,
  });
  openPanel("Delivered!");
  tone(980, 0.4);
  save(true);
}
export function interact() {
  const npc = nearby();
  if (npc && (!active() || distance() > 5)) {
    if (npc === locals[3]) {
      mount().energy = 100;
      g.condition = 100;
      save();
    }
    return tell(npc.name + ": " + npc.line);
  }
  if (!active()) return openPanel("Dispatch");
  if (distance() > 5 || g.y > 1)
    return tell("Move closer to " + destination().place);
  if (g.step < 3 && !fits(g.ride)) {
    const i = g.mounts.findIndex((m, i) => m.owned && fits(i));
    patch({ selected: i < 0 ? g.ride : i });
    tell("Select suitable transport for " + active().kg + " kg");
    return openPanel("Mount Station");
  }
  input.anim = 0.65;
  input.speed = 0;
  switch (g.step) {
    case 0:
      g.step = 1;
      tell("Collected • Scan at the sorting center");
      break;
    case 1:
      openPanel("Scan parcel");
      break;
    case 2:
      if (stop()) return openPanel("Quest stop");
      if (g.job === 8 && !g.flown)
        return tell("Take flight with your dragon first");
      openPanel("Customer");
      break;
    case 3:
      g.step = 4;
      tell("Payment collected");
      break;
    case 4:
      window.dispatchEvent(new Event("proof"));
      openPanel("Proof of delivery");
      break;
  }
  save();
}
export function action(code: string) {
  const p = state().panel;
  if (
    code === "Escape" ||
    (p &&
      ((code === "KeyM" && p === "World Map") ||
        (code === "Tab" && p === "Dispatch")))
  ) {
    if (p === "Delivered!") {
      if (!g.demo || g.delivered < 3) openPanel("");
      return;
    }
    openPanel(p ? state().back : state().screen === "Game" ? "Paused" : "");
    return;
  }
  if (p || state().screen !== "Game") return;
  const i = g.ride;
  if (code === "KeyE") interact();
  if (code === "Tab") openPanel("Dispatch");
  if (code === "KeyM") openPanel("World Map");
  if (code === "KeyR") switchRide(i === 7 ? g.last : 7);
  if (code === "KeyQ") openPanel("Mount Station");
  if (code === "Space" && !input.fly && g.y <= 0.01 && i !== 0) {
    input.vy = i === 1 ? 10 : 6;
    tone(330);
  }
  if (code === "KeyF" && input.cool > 0)
    return tell("Ready in " + Math.ceil(input.cool) + "s");
  if (code === "KeyF" && input.cool <= 0) {
    if (mount().energy < 12 && !input.fly) return tell("Rest to regain energy");
    tone([320, 390, 740, 210, 135, 90, 160, 500][i], 0.3);
    input.cool = i === 6 ? 1 : 5;
    input.boost = 1.6 + mount().training * 0.3;
    mount().energy = Math.max(0, mount().energy - 5);
    if (i === 6) input.fly = !input.fly;
    if (i === 4 && distance() < 5 && active() && g.step === 0) interact();
    if (i === 5) {
      input.traffic = 0;
      if (g.event === 3) g.event = 0;
    }
    if (i === 2 && active() && g.step === 2) {
      g.left += 2;
      g.face = g.yaw = Math.atan2(destination().x - g.x, g.z - destination().z);
    }
    tell(
      i === 2
        ? `Sniff! ${destination().place} • ${Math.round(distance())} m`
        : i === 6
          ? input.fly
            ? "Climb: Space • descend: Shift • F land"
            : "Landing"
          : skills[i],
    );
  }
}
export function hurt() {
  if (input.cool > 4.7 || input.landing > 0) return;
  input.landing = 1;
  if (cargo() && active()?.type === "Fragile") {
    g.damage = Math.min(4, g.damage + 1);
    tell("Fragile cargo jolted! −1 star");
  }
  if (g.ride === 0) g.condition = Math.max(0, g.condition - 2);
}
export function update(
  dt: number,
  blockedAt: (x: number, z: number, y?: number) => boolean,
) {
  const blocked = (x: number, z: number) => blockedAt(x, z, g.y);
  const k = input.keys,
    i = g.ride,
    m = mount(),
    prev = g.clock;
  g.clock += dt;
  const crossed = (seconds: number) =>
    Math.floor(prev / seconds) !== Math.floor(g.clock / seconds);
  if (Math.abs(input.speed) > 2 && crossed(i === 0 ? 0.28 : 0.44))
    tone([94, 130, 245, 158, 76, 54, 112, 180][i], i === 0 ? 0.18 : 0.055);
  if (active() && g.step >= 2) {
    g.left -= dt;
    if (g.left <= 0 && g.left + dt > 0) tell("Running late • reduced reward");
  }
  if (crossed(60)) {
    g.weather = Math.floor(Math.random() * 4);
    if (g.shift && g.staff) {
      const n = Math.min(g.staff, g.fleet + 1) * (1 + g.hubs),
        income = n * (24 + g.sort * 4);
      g.cash += income;
      g.volume += n;
      g.revenue += income;
      tell(`Office • ${n} deliveries +${income}`);
    }
  }
  if (crossed(70)) {
    g.event = 1 + Math.floor(Math.random() * 4);
    g.eventTime = g.event === 1 ? 60 : 24;
    if (g.event === 2) input.traffic = 24;
    tell(
      [
        "",
        "Flash bonus • Express deliveries +80 coins",
        "Rush hour • road traffic slowing",
        "Roadworks north of the City • use the left lane",
        "North bridge closed • divert via the village",
      ][g.event],
    );
  }
  if (g.eventTime > 0) {
    g.eventTime -= dt;
    if (g.eventTime <= 0) g.event = 0;
  }
  if (i === 0 && g.condition === 0 && crossed(20))
    tell("Engine trouble • repair at Mount Station");
  if (crossed(38) && i > 0 && i < 7) {
    input.quirk = 1.3;
    tell(
      [
        "",
        "Ears up!",
        "Butterfly chase!",
        "Happy wiggle!",
        "Banana break!",
        "ROAR!",
        "Wing stretch!",
      ][i],
    );
  }
  for (const t of [
    "anim",
    "boost",
    "cool",
    "lookHold",
    "quirk",
    "landing",
    "traffic",
  ] as const)
    input[t] = Math.max(0, input[t] - dt);
  const x = +k.has("KeyD") - +k.has("KeyA") + input.x,
    f = +k.has("KeyW") - +k.has("KeyS") + input.y,
    fast = k.has("ShiftLeft"),
    road =
      Math.min(
        Math.abs(g.x - Math.round(g.x / 40) * 40),
        Math.abs(g.z - Math.round(g.z / 40) * 40),
      ) < 5;
  // Arrow keys orbit the view on every ride (menus keep them for navigation).
  const orbit = +k.has("ArrowRight") - +k.has("ArrowLeft");
  if (orbit) {
    g.yaw += orbit * dt * 2.4;
    input.lookHold = 1.1;
  }
  let a = g.yaw,
    mag = Math.min(1, Math.hypot(x, f));
  if (i === 0) {
    // The bike owns its heading; the camera chases it (see below) instead of
    // being yanked around by every steering input.
    a = g.face + x * dt * 2.35;
    mag = Math.max(-0.48, Math.min(1, f));
    if (k.has("Space")) mag = 0;
  } else if (mag > 0.05) a += Math.atan2(x, f);
  else a = g.face;
  const turn = Math.atan2(Math.sin(a - g.face), Math.cos(a - g.face));
  g.face += turn * Math.min(1, dt * (i === 2 ? 22 : i === 4 ? 5 : 13));
  if (i === 0) g.face = a;
  let speed =
    speeds[i] *
    (1 + m.training * 0.09 + Math.min(m.bond, 100) * 0.001) *
    (input.boost
      ? [1.55, 1.9, 2.1, 2, 1.25, 1.7, 1.4, 1.5][i]
      : fast && !input.fly
        ? 1.35
        : 1) *
    (m.energy <= 1 ? 0.52 : 1);
  if (g.y < 1) {
    if (g.x < -129) speed *= 1.33;
    if (i === 0) speed *= (road ? 1 : 0.5) * (g.condition < 15 ? 0.5 : 1);
    if (input.traffic && road && i !== 2) speed *= 0.65;
    if (g.weather === 1 && i !== 3 && i !== 4) speed *= 0.82;
    if (i === 3 && (!road || g.weather === 1)) speed *= 1.4;
  }
  input.speed +=
    (speed * mag - input.speed) *
    Math.min(1, dt * (i === 0 && !k.has("Space") ? 3 : i === 3 ? 4 : 10));
  if (i === 0 && k.has("Space")) input.speed *= 0.6;
  // Chase cam: while the bike moves or steers the view eases in behind it,
  // unless the player has just taken manual control of the camera.
  if (i === 0 && !input.lookHold && (Math.abs(input.speed) > 0.8 || x !== 0)) {
    const d = Math.atan2(Math.sin(g.face - g.yaw), Math.cos(g.face - g.yaw));
    g.yaw += d * Math.min(1, dt * 8);
  }
  if (i === 3 && input.quirk) g.face += dt * Math.sin(g.clock * 14) * 2;
  input.phase += Math.abs(input.speed) * dt * 1.65;
  if (input.fly && m.energy < 1) {
    input.fly = false;
    tell("Tired wings • gliding down");
  }
  m.energy = Math.min(
    100,
    Math.max(
      0,
      m.energy +
        dt *
          (input.fly
            ? -2.5
            : mag < 0.05
              ? 4
              : fast
                ? -2
                : i === 0
                  ? -0.6
                  : 0.3),
    ),
  );
  if (input.fly) {
    g.y = Math.min(
      35,
      g.y + dt * (k.has("Space") ? 9 : fast ? -7 : g.y < 6 ? 5 : 0),
    );
    g.y = Math.max(0.1, g.y);
    if (g.y > 4) g.flown = true;
  } else {
    input.vy = Math.max(i === 6 ? -5 : -20, input.vy - dt * 20);
    g.y = Math.max(0, g.y + input.vy * dt);
    if (!g.y) input.vy = 0;
  }
  if (i === 6 && blocked(g.x, g.z)) {
    for (let h = 1; h <= 42; h++)
      if (!blockedAt(g.x, g.z, h)) {
        g.y = h;
        input.vy = 0;
        break;
      }
  }
  const nx = g.x + Math.sin(g.face) * dt * input.speed,
    nz = g.z - Math.cos(g.face) * dt * input.speed;
  if (!blocked(nx, g.z)) g.x = nx;
  else if (Math.abs(input.speed) > 6) hurt();
  if (!blocked(g.x, nz)) g.z = nz;
  else if (Math.abs(input.speed) > 6) hurt();
}
