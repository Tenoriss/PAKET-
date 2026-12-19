import { motion } from "framer-motion";
import { useState } from "react";
import {
  Monitor,
  Smartphone,
  Gamepad2,
  Keyboard,
  Move,
  Wifi,
  Check,
  X,
  Package,
  MapPinned,
  ScanBarcode,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  g,
  stop,
  completeStop,
  checkpoints,
  state,
  patch,
  refresh,
  jobs,
  available,
  active,
  accept,
  cancel,
  openPanel as show,
  save,
  finish,
  objective,
  start,
  home,
  rides,
  icons,
  caps,
  speeds,
  skills,
  rank,
  ranks,
  spend,
  tell,
  switchRide,
  prefs,
  roads,
  hub,
  spawn,
  destination,
  distance,
  tone,
} from "./game";
import { pair, selectMode } from "./controls";
export function MapView({ mini = false }: { mini?: boolean }) {
  const p = destination(),
    x = Math.round(g.x / 40) * 40,
    z = Math.round(g.z / 40) * 40;
  return (
    <svg
      className={mini ? "mini" : "atlas"}
      viewBox={mini ? `${g.x - 55} ${g.z - 55} 110 110` : "-142 -142 284 284"}
    >
      <rect x="-250" y="-250" width="500" height="500" fill="#96d367" />
      <path fill="#51ac82" d="M20 -142H142V-20H20Z" />
      <path fill="#ffda94" d="M-142 -142H20V20H-142Z" />
      <path fill="#c3d8ae" d="M-142 20H20V142H-142Z" />
      <path stroke="#4abeda" strokeWidth="7" d="M60 -140V140" />
      {roads.map((n) => (
        <path
          key={n}
          d={`M${n} -140V140M-140 ${n}H140`}
          stroke="#fff7d9"
          strokeWidth="7"
        />
      ))}
      {!mini &&
        ["Metro City", "Wilderness", "Suburban", "Green Village"].map(
          (t, i) => (
            <text
              key={t}
              x={i % 2 ? 80 : -60}
              y={i < 2 ? -57 : 63}
              textAnchor="middle"
              fontSize="10"
              fill="#1c4264"
            >
              {t}
            </text>
          ),
        )}
      {jobs.map((j) => (
        <circle key={j.id} cx={j.x} cy={j.z} r="3" fill="#264777" />
      ))}
      <rect
        x={spawn.x - 4}
        y={spawn.z - 4}
        width="8"
        height="8"
        rx="1"
        fill="#ff7ab8"
      />
      <rect
        x={hub.x - 5}
        y={hub.z - 5}
        width="10"
        height="10"
        fill="#fc8829"
      />
      {active() && (
        <>
          <polyline
            fill="none"
            stroke="#dd5c23"
            strokeWidth="2.7"
            strokeDasharray="5 2"
            points={`${g.x},${g.z} ${x},${z} ${p.x},${z} ${p.x},${p.z}`}
          />
          <circle
            cx={p.x}
            cy={p.z}
            r="6"
            fill="#ffca00"
            stroke="#af470e"
            strokeWidth="2"
          />
        </>
      )}
      <path
        transform={`translate(${g.x} ${g.z}) rotate(${(g.yaw * 180) / Math.PI})`}
        d="M0 -8L6 6L0 3L-6 6Z"
        fill="#126fe3"
        stroke="white"
        strokeWidth="1.8"
      />
    </svg>
  );
}
const labels = ["PC / Desktop", "Mobile Touchscreen", "Dual Screen"],
  desc = [
    "Keyboard, mouse or gamepad",
    "Play directly on your phone",
    "Phone controls your laptop",
  ],
  layout = [
    "WASD  •  Mouse  •  E",
    "Joystick  •  Swipe  •  Tap",
    "Wi-Fi  •  QR  •  Touch",
  ];
function Modes() {
  const s = state();
  return (
    <>
      <div className="modes">
        {labels.map((name, i) => (
          <button
            key={name}
            className={prefs.mode === i ? "chosen" : ""}
            onClick={() => selectMode(i)}
          >
            <div className="preview">
              {i !== 1 && <Monitor size={74} />}
              {i !== 0 && <Smartphone size={i === 1 ? 75 : 48} />}
              <div>
                {i === 0 ? (
                  <>
                    <Keyboard />
                    <Gamepad2 />
                  </>
                ) : i === 1 ? (
                  <>
                    <Move />
                    <Gamepad2 />
                  </>
                ) : (
                  <Wifi />
                )}
              </div>
            </div>
            <h3>{name}</h3>
            {desc[i]}
            <small>{layout[i]}</small>
            <strong>{prefs.mode === i ? "✓ Selected" : "Select"}</strong>
          </button>
        ))}
      </div>
      {prefs.mode === 2 ? (
        <div className="card">
          {s.qr && (
            <>
              <QRCodeSVG value={s.qr} size={142} />
              <h3>Scan on the same Wi-Fi • {s.pin}</h3>
              <p>Or open {s.qr.split("=")[0]}= and enter the code.</p>
            </>
          )}
          <p>{s.link || "Start the LAN companion using npm run dev:all"}</p>
          <button onClick={pair}>New pairing</button>
        </div>
      ) : prefs.mode === 0 ? (
        <div className="card">
          W/S accelerate or reverse • A/D steer • Space brake or jump • Drag or
          ← → to look • Scroll to zoom • Shift sprint • E interact • F skill •
          R mount / dismount • Q station • M map • Tab orders • Esc pause
          <br />
          Gamepad: left stick move, right stick look, A jump, X act, Y skill, B
          mount.{" "}
          {navigator.getGamepads?.()[0]
            ? "Gamepad connected."
            : "Keyboard ready."}
        </div>
      ) : (
        <div className="card">
          Left thumb to steer, swipe to look. Right thumb for ride skills, jump
          and action.{" "}
          {navigator.maxTouchPoints
            ? "Touch supported."
            : "No touchscreen detected • pointer preview available."}
        </div>
      )}
    </>
  );
}
function Settings() {
  function change(k: string, v: number | boolean) {
    Object.assign(prefs, { [k]: v });
    localStorage.setItem("paket-prefs", JSON.stringify(prefs));
    refresh();
  }
  return (
    <>
      <button
        className="primary wide"
        onClick={() => show("Controls", "Settings")}
      >
        <Gamepad2 /> Controls • {labels[prefs.mode]}
      </button>
      <div className="card">
        {(["sound", "music", "resolution", "npcs", "sensitivity"] as const).map(
          (k, i) => (
            <label key={k}>
              {
                [
                  "Sound FX",
                  "Music",
                  "Resolution",
                  "Pedestrians",
                  "Camera speed",
                ][i]
              }
              <input
                type="range"
                min={[0, 0, 45, 0, 30][i]}
                max={[100, 100, 125, 20, 180][i]}
                value={prefs[k]}
                onChange={(e) => {
                  change(k, +e.target.value);
                  if (i === 1) tone(520, 0.2, true);
                }}
              />
              {prefs[k]}
            </label>
          ),
        )}
        {(["mute", "shadows", "effects", "high"] as const).map((k, i) => (
          <label key={k}>
            {
              [
                "Mute all",
                "Contact shadows",
                "Rain effects",
                "High quality • 60 FPS target",
              ][i]
            }
            <input
              type="checkbox"
              checked={prefs[k]}
              onChange={() => change(k, !prefs[k])}
            />
          </label>
        ))}
      </div>
      <small>
        Low preset targets 30 FPS. Resolution adjusts on slow devices.
      </small>
    </>
  );
}
function Portrait({ index }: { index: number }) {
  return (
    <div
      className="portrait"
      style={{
        backgroundPosition: `${((index % 4) * 100) / 3}% ${index < 4 ? 0 : 100}%`,
      }}
    />
  );
}
function Station() {
  const i = state().selected,
    m = g.mounts[i],
    j = jobs.find((j) => j.unlock === i);
  function care(type: number) {
    if (type === 0) {
      if (!spend(10)) return;
      m.bond += 10;
      m.energy = 100;
    } else if (type === 1) {
      if (!spend(85)) return;
      m.training++;
    } else if (type === 2) {
      if (!spend(15)) return;
      m.color = (m.color + 1) % 4;
    } else if (type === 3) {
      if (!spend(20)) return;
      g.condition = 100;
    } else {
      if (g.egg === 1) tell("A baby dragon hatched!");
      g.egg++;
      if (g.egg === 4) {
        m.owned = true;
        m.bond = 20;
        g.egg = 0;
        tell("Dragon bonded • Flight unlocked!");
      }
    }
    save();
    refresh();
  }
  return (
    <>
      <div className="grid grid-cols-4 gap-2">
        {rides.map((name, k) => (
          <button
            key={name}
            className={i === k ? "chosen" : ""}
            onClick={() => patch({ selected: k })}
          >
            <Portrait index={k} />
            {name}
            <small>
              {!g.mounts[k].owned
                ? "Locked"
                : k === g.ride
                  ? "Active"
                  : "Ready"}
            </small>
          </button>
        ))}
      </div>
      <div className="card">
        <h3>
          {icons[i]} {rides[i]} • {skills[i]}
        </h3>
        <p>
          {speeds[i]} m/s base • {caps[i]} kg • {g.cash} coins
        </p>
        <p>
          {
            [
              "Road specialist. Brake with Space.",
              "Big jumps and open-field sprints.",
              "Slips past traffic. Sniffs out your target.",
              "Slides faster in mud and rain.",
              "Lift parcels with F at the hub.",
              "Stomp to clear a traffic jam.",
              "Toggle flight, climb and glide.",
              "Run and jump between deliveries.",
            ][i]
          }
        </p>
        {m.owned ? (
          <>
            {i !== 7 && (
              <>
                <label>
                  Name
                  <input
                    value={m.name}
                    maxLength={16}
                    onChange={(e) => {
                      m.name = e.target.value;
                      refresh();
                    }}
                  />
                </label>
                <p>
                  Bond {m.bond} • Training {m.training}/5 • Energy{" "}
                  {Math.ceil(m.energy)}%{i === 0 && ` • Health ${g.condition}%`}
                </p>
                <div className="row">
                  <button onClick={() => care(0)}>
                    {i ? "Feed" : "Fuel"} · 10
                  </button>
                  <button disabled={m.training >= 5} onClick={() => care(1)}>
                    {i ? "Train" : "Tune"} · 85
                  </button>
                  <button onClick={() => care(2)}>Gear color · 15</button>
                  {!i && <button onClick={() => care(3)}>Repair · 20</button>}
                </div>
              </>
            )}
            <button className="primary wide" onClick={() => switchRide(i)}>
              {i === 7 ? "Dismount" : "Ride " + m.name}
            </button>
          </>
        ) : i === 6 && g.egg ? (
          <button className="primary" onClick={() => care(4)}>
            {["", "Hatch egg", "Feed hatchling", "Bond & ride"][g.egg]}
          </button>
        ) : (
          <p>
            Quest: {j?.title} • Deliver to {j?.npc} at {j?.place}.{" "}
            {!available(j!.id) && "Requires earlier quests or career levels."}
          </p>
        )}
      </div>
    </>
  );
}
function Office() {
  const level = rank();
  return (
    <>
      <div className="card">
        <h3>
          {ranks[level]} • {g.cash} coins
        </h3>
        <p>
          Fleet revenue {g.revenue} • Total expenses {g.spent} • Volume{" "}
          {g.volume}
        </p>
        <p>
          Working {g.shift ? Math.min(g.staff, g.fleet + 1) : 0} / {g.staff} •
          Every minute each equipped courier delivers {1 + g.hubs} orders at{" "}
          {24 + 4 * g.sort} coins each.
        </p>
      </div>
      {level < 3 ? (
        <p>Reach Delivery Supervisor (600 XP) to hire your first employee.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {(["staff", "fleet", "sort", "hubs"] as const).map((k, i) => {
              const price = [120, 150, 180, 300][i];
              return (
                <button
                  key={k}
                  disabled={level < [3, 3, 4, 5][i] || g[k] >= 6}
                  onClick={() => {
                    if (spend(price)) {
                      g[k]++;
                      save();
                    }
                  }}
                >
                  {
                    [
                      "Recruit courier",
                      "Buy vehicle",
                      "Upgrade sorting",
                      "Open hub",
                    ][i]
                  }{" "}
                  ({g[k]})
                  <small>
                    {price} coins • Lv {[4, 4, 5, 6][i]}
                  </small>
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              g.shift = !g.shift;
              refresh();
            }}
          >
            {g.shift ? "End" : "Start"} staff shift
          </button>
        </>
      )}
    </>
  );
}
function Dispatch() {
  const job = active();
  return (
    <>
      <div className="row">
        <button onClick={() => show("World Map", "Dispatch")}>Map</button>
        <button onClick={() => show("Mount Station", "Dispatch")}>Rides</button>
        <button onClick={() => show("Profile", "Dispatch")}>History</button>
      </div>
      {g.event === 1 && (
        <h3>Flash bonus • Express +80 ({Math.ceil(g.eventTime)}s)</h3>
      )}
      {!g.delivered && !job && (
        <p className="intro">
          You're at home. Accept an order, ride to the Sorting Center to
          collect the parcel, then follow the map to the customer.
        </p>
      )}
      <p>
        Collect parcel • Kirana Sorting Center{" "}
        {g.demo ? "• Demo: finish any 3 runs" : "• " + g.cash + " coins"}
      </p>
      {(job ? [job] : jobs.filter((j) => available(j.id))).map((j) => (
        <div key={j.id} className="card">
          <small>
            PKT-{100 + j.id} • {j.type} • {j.kg} kg •{" "}
            {job ? Math.ceil(g.left) : j.time + 10 * g.sort}s
          </small>
          <h3>
            {j.title} <em>+{j.pay} coins</em>
          </h3>
          <p>
            {j.npc} • {j.place} ({Math.round(Math.hypot(j.x, j.z))} m)
          </p>
          {!!j.unlock && !g.mounts[j.unlock].owned && (
            <p>
              {icons[j.unlock]} Quest • {rides[j.unlock]}{" "}
              {j.unlock === 6 ? "egg" : "unlock"} • {checkpoints[j.id]?.task} at{" "}
              {checkpoints[j.id]?.place}
            </p>
          )}
          <small>
            {j.type === "Fragile"
              ? "Avoid impacts to protect your rating."
              : j.id === 8
                ? "Requires flight"
                : j.id === 2
                  ? "Ride required"
                  : j.kg > 30
                    ? "Heavy transport required"
                    : ""}
          </small>
          {job ? (
            <div className="row">
              <button className="primary" onClick={() => show("")}>
                {objective()}
              </button>
              <button
                onClick={() =>
                  tell(
                    `${j.npc}: Meet me at ${j.place} (${j.x}, ${j.z}). Look for the gold ring!`,
                  )
                }
              >
                Contact
              </button>
              <button onClick={() => show("Cancel order?", "Dispatch")}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="primary wide" onClick={() => accept(j.id)}>
              Accept order
            </button>
          )}
        </div>
      ))}
      {!job && (
        <small>New work opens as you level up and complete mount quests.</small>
      )}
    </>
  );
}
export function Panels() {
  const s = state(),
    p = s.panel,
    j = active(),
    [scanned, scan] = useState(false);
  const close = () =>
    show(
      s.back ||
        ((p === "Settings" || p === "Controls") && s.screen === "Game"
          ? "Paused"
          : ""),
    );
  let content: React.ReactNode;
  switch (p) {
    case "Controls":
      content = <Modes />;
      break;
    case "Settings":
      content = <Settings />;
      break;
    case "Dispatch":
      content = <Dispatch />;
      break;
    case "Cancel order?":
      content = (
        <>
          <p>This will count as a failed delivery.</p>
          <button onClick={cancel}>Return parcel</button>
        </>
      );
      break;
    case "Profile":
      content = (
        <>
          <h3>
            {s.identity} • Lv {rank() + 1}
          </h3>
          <p>
            {ranks[rank()]} • {g.xp} XP • {g.rep} reputation
          </p>
          <div className="card">
            {g.delivered} delivered • {g.failed} cancelled • {g.late} late
            <br />
            On time:{" "}
            {g.delivered ? Math.round(100 - (100 * g.late) / g.delivered) : 0}%
            • Rating {g.delivered ? (g.rep / g.delivered).toFixed(1) : "–"} ★
          </div>
          {s.identity === "Guest" && (
            <button onClick={() => start("Google")}>Link to Google</button>
          )}
          {g.history.map((h, i) => (
            <p key={i}>{h}</p>
          ))}
        </>
      );
      break;
    case "Office":
      content = <Office />;
      break;
    case "Mount Station":
      content = <Station />;
      break;
    case "World Map":
      content = (
        <>
          <MapView />
          <p>
            <MapPinned size={18} /> {destination().place} •{" "}
            {Math.round(distance())} m • North ↑
          </p>
          <small>
            Orange: Sorting Center • Pink: home • Yellow: target • Blue: you
          </small>
        </>
      );
      break;
    case "Paused":
      content = (
        <>
          <button className="primary wide" onClick={() => show("")}>
            Resume
          </button>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Dispatch",
              "World Map",
              "Mount Station",
              "Profile",
              "Office",
              "Settings",
              "Controls",
            ].map((t) => (
              <button key={t} onClick={() => show(t, "Paused")}>
                {t}
              </button>
            ))}
            <button onClick={home}>
              {g.demo ? "End demo" : "Save & exit"}
            </button>
          </div>
        </>
      );
      break;
    case "Play Demo":
      content = (
        <>
          <h3>Three deliveries in Kirana</h3>
          <div className="card">
            Run muffins to the market, bring treats to a rescue dog and visit
            Green Stables. Try a horse from the Mount Station. Demo progress is
            temporary.
          </div>
          <button className="primary wide" onClick={() => start("Demo")}>
            Start demo
          </button>
        </>
      );
      break;
    case "Google sign-in":
      content = (
        <>
          <p>
            Google sign-in needs Firebase configuration. Guest saves stay on
            this device.
          </p>
          <div className="card">
            Set the Firebase web app variables in .env.local and enable Google
            authentication and Firestore. See README for setup.
          </div>
          <button
            className="primary"
            onClick={() => (s.screen === "Home" ? start("Guest") : close())}
          >
            {s.screen === "Home" ? "Play as Guest" : "Keep guest profile"}
          </button>
        </>
      );
      break;
    case "Scan parcel":
      content = (
        <>
          <h3>
            {j.title} • {j.kg} kg
          </h3>
          <div className={"barcode " + (scanned ? "valid" : "")} />
          <p>
            PKT-{100 + j.id} •{" "}
            {scanned ? "Matched to " + j.npc : "Ready to scan"}
          </p>
          <button
            className="primary wide"
            onClick={() => {
              if (!scanned) {
                scan(true);
                tone(1200, 0.25);
              } else {
                g.step = 2;
                save();
                show("");
                tell("Validated • Follow the map to " + j.place);
              }
            }}
          >
            {scanned ? <Check /> : <ScanBarcode />}
            {scanned ? "Confirm route" : "Scan barcode"}
          </button>
        </>
      );
      break;
    case "Quest stop":
      content = (
        <>
          <Portrait index={j.unlock} />
          <h3>{stop()?.place}</h3>
          <p>{stop()?.hint}</p>
          <button className="primary wide" onClick={completeStop}>
            {stop()?.task}
          </button>
        </>
      );
      break;
    case "Customer":
      content = (
        <>
          <h3>{j.npc}</h3>
          <p>“{j.line}”</p>
          <button
            className="primary wide"
            onClick={() => {
              g.step = j.id === 4 ? 3 : 4;
              show("");
              save();
            }}
          >
            <Package />
            Hand over parcel
          </button>
        </>
      );
      break;
    case "Proof of delivery":
      content = (
        <>
          <img className="rounded-xl w-full" src={s.proof} />
          <p>
            PKT-{100 + j.id} • {j.npc} • {j.place}
          </p>
          <button className="primary wide" onClick={finish}>
            Submit proof
          </button>
        </>
      );
      break;
    case "Delivered!":
      content = (
        <>
          <motion.div
            className="prize"
            initial={{ scale: 0.2, rotate: -25 }}
            animate={{ scale: 1, rotate: 0 }}
          >
            <Portrait index={s.selected} />
          </motion.div>
          <h3>{s.reward}</h3>
          <p>{g.history[0]}</p>
          {g.demo && g.delivered >= 3 ? (
            <>
              <h3>Demo complete!</h3>
              <button className="primary wide" onClick={() => start("Guest")}>
                Play full game
              </button>
              <button onClick={home}>Main menu</button>
            </>
          ) : (
            <div className="row">
              <button className="primary" onClick={() => show("Dispatch")}>
                More orders
              </button>
              <button onClick={() => show("Mount Station")}>
                Mount Station
              </button>
              <button onClick={() => show("")}>Explore</button>
            </div>
          )}
        </>
      );
      break;
    default:
      return null;
  }
  return (
    <div className="shade">
      <motion.section
        className={"panel " + (p === "Controls" ? "large" : "")}
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
      >
        <header>
          <h2>{p}</h2>
          {p !== "Delivered!" && (
            <button aria-label="Close" onClick={close}>
              <X />
            </button>
          )}
        </header>
        {content}
      </motion.section>
    </div>
  );
}
