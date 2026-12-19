import { useEffect, useRef, useState } from "react";
import { ArrowUp, Map, Package, Pause, RefreshCw } from "lucide-react";
import {
  action,
  clearInput,
  g,
  input,
  prefs,
  patch,
  refresh,
  skills,
  state,
  tell,
} from "./game";
export const phone = new URLSearchParams(location.search).has("pad");
let host: WebSocket | undefined, remote: WebSocket | undefined;
const codes = [
  "ArrowLeft",
  "ArrowRight",
  "Enter",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyE",
  "KeyF",
  "KeyM",
  "KeyQ",
  "KeyR",
  "ShiftLeft",
  "Space",
  "Tab",
  "Escape",
];
const clamp = (n: number, max = 1) => Math.max(-max, Math.min(max, n));
function send(data: object) {
  if (remote?.readyState === 1) remote.send(JSON.stringify(data));
}
function key(code: string, down: boolean) {
  if (!codes.includes(code)) return;
  if (phone) {
    send({ type: "key", code, down });
    if (down) navigator.vibrate?.(14);
    return;
  }
  if (down) {
    if (state().panel && ["ArrowLeft", "ArrowRight", "Enter"].includes(code)) {
      const buttons = [
          ...document.querySelectorAll<HTMLButtonElement>(
            ".panel button:not(:disabled)",
          ),
        ],
        current = buttons.indexOf(document.activeElement as HTMLButtonElement),
        first = buttons.findIndex((b) => !b.closest("header"));
      if (!buttons.length) return;
      const next =
        buttons[
          current < 0
            ? Math.max(0, first)
            : (current + (code === "ArrowLeft" ? -1 : 1) + buttons.length) %
              buttons.length
        ];
      if (code === "Enter") {
        (
          buttons[current] ||
          buttons.find((b) => b.classList.contains("primary")) ||
          next
        ).click();
      } else {
        next.focus();
        next.scrollIntoView({ block: "nearest" });
      }
      return;
    }
    if (!input.keys.has(code)) action(code);
    input.keys.add(code);
  } else input.keys.delete(code);
}
function stick(x: number, y: number) {
  if (phone) return send({ type: "stick", x, y });
  input.x = clamp(x);
  input.y = clamp(y);
}
function look(x: number, y: number) {
  if (phone) return send({ type: "look", x, y });
  if (state().panel) return;
  // Manual orbit takes priority: the auto-follow waits before easing back.
  if (x) input.lookHold = 1.1;
  g.yaw += clamp(x, 100) * 0.000056 * prefs.sensitivity;
  input.pitch = Math.max(-0.05, Math.min(1.2, input.pitch + y * 0.004));
}
export function setup(canvas: HTMLCanvasElement) {
  let dragging = -1;
  canvas.onpointerdown = (e) => {
    dragging = e.pointerId;
    canvas.setPointerCapture(dragging);
  };
  canvas.onpointermove = (e) => {
    if (dragging === e.pointerId) look(e.movementX, e.movementY);
  };
  canvas.onpointerup = canvas.onpointercancel = () => (dragging = -1);
  canvas.onwheel = (e) =>
    (input.zoom = Math.max(3.4, Math.min(13, input.zoom + e.deltaY * 0.009)));
  const press = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement && e.code !== "Escape") return;
    // Left/Right orbit the camera while playing; inside a panel the browser
    // keeps its usual behaviour (they are filtered out below).
    const cam =
      !state().panel &&
      state().screen === "Game" &&
      (e.code === "ArrowLeft" || e.code === "ArrowRight");
    if (
      !codes.includes(e.code) ||
      e.repeat ||
      (e.type === "keydown" &&
        !cam &&
        ["Enter", "ArrowLeft", "ArrowRight"].includes(e.code))
    )
      return;
    e.preventDefault();
    key(e.code, e.type === "keydown");
  };
  window.addEventListener("keydown", press);
  window.addEventListener("keyup", press);
  window.addEventListener("blur", clearInput);
  let buttons: boolean[] = [],
    was = false;
  const poll = setInterval(() => {
    if (prefs.mode !== 0) return;
    const pad = navigator.getGamepads?.()[0];
    if (!pad) {
      if (was) clearInput();
      was = false;
      return;
    }
    was = true;
    const axis = (i: number) =>
      Math.abs(pad.axes[i]) > 0.14 ? pad.axes[i] : 0;
    stick(axis(0), -axis(1));
    look(axis(2) * 10, axis(3) * 8);
    (state().panel
      ? [
          "Enter",
          "Escape",
          "Enter",
          "KeyF",
          "ArrowLeft",
          "ArrowRight",
          "ShiftLeft",
          "KeyW",
          "KeyQ",
          "Escape",
          "_",
          "_",
          "ArrowLeft",
          "ArrowRight",
          "ArrowLeft",
          "ArrowRight",
        ]
      : [
          "Space",
          "KeyR",
          "KeyE",
          "KeyF",
          "Tab",
          "KeyM",
          "ShiftLeft",
          "KeyW",
          "KeyQ",
          "Escape",
        ]
    ).forEach((code, j) => {
      const down = !!pad.buttons[j]?.pressed;
      if (down !== buttons[j]) key(code, down);
      buttons[j] = down;
    });
  }, 20);
  return () => {
    clearInterval(poll);
    window.removeEventListener("keydown", press);
    window.removeEventListener("keyup", press);
    window.removeEventListener("blur", clearInput);
  };
}
const url = () =>
  `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/paket-pad`;
export function disconnect() {
  host?.close();
  host = undefined;
  clearInput();
  patch({ link: "", pin: "", qr: "" });
}
export function pair() {
  disconnect();
  patch({ link: "Connecting…" });
  const ws = (host = new WebSocket(url()));
  const timer = setTimeout(() => {
    if (!state().pin) ws.close();
  }, 4000);
  ws.onopen = () => ws.send('{"type":"host"}');
  ws.onmessage = (e) => {
    if (ws !== host) return;
    const m = JSON.parse(e.data);
    if (m.pin)
      patch({ pin: m.pin, qr: m.url + m.id, link: "Waiting for phone" });
    if (m.online !== undefined) {
      clearInput();
      patch({ link: m.online ? "Connected" : "Disconnected • reconnecting" });
    }
    if (m.type === "key") key(m.code, !!m.down);
    if (Number.isFinite(m.x) && Number.isFinite(m.y)) {
      if (m.type === "stick") stick(m.x, m.y);
      if (m.type === "look") look(m.x, m.y);
    }
  };
  const status = setInterval(() => {
    if (ws.readyState === 1)
      ws.send(
        JSON.stringify({
          type: "status",
          ride: g.ride,
          panel: state().panel,
          fly: input.fly,
        }),
      );
  }, 250);
  ws.onerror = () => {
    if (ws === host) patch({ link: "Check the companion and local network." });
  };
  ws.onclose = (e) => {
    clearInterval(status);
    clearTimeout(timer);
    if (host === ws) {
      clearInput();
      patch({
        link:
          e.reason ||
          "Companion unavailable • run npm run dev:all on your laptop and open its local URL.",
        pin: "",
        qr: "",
      });
    }
  };
}
export function selectMode(mode: number) {
  prefs.mode = mode;
  localStorage.setItem("paket-prefs", JSON.stringify(prefs));
  if (mode === 2) pair();
  else disconnect();
  refresh();
  tell(["Desktop enabled", "Touch enabled", "Starting pairing"][mode]);
}
export function Pad({
  ride,
  fly = false,
  panel,
}: {
  ride: number;
  fly?: boolean;
  panel?: string;
}) {
  const nub = useRef<HTMLDivElement>(null);
  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - b.left - b.width / 2) / (b.width * 0.36),
      y = (e.clientY - b.top - b.height / 2) / (b.height * 0.36),
      l = Math.max(1, Math.hypot(x, y));
    stick(x / l, -y / l);
    nub.current!.style.transform = `translate(${(x / l) * b.width * 0.32}px,${(y / l) * b.height * 0.32}px)`;
  }
  const btn = (code: string, label: React.ReactNode) => (
    <button
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        key(code, true);
      }}
      onLostPointerCapture={() => key(code, false)}
    >
      {label}
    </button>
  );
  if (phone && panel)
    return (
      <div className="pad remote">
        <div className="padmenu">
          {btn("Escape", "Back")}
          {btn("ArrowLeft", "Prev")}
          {btn("ArrowRight", "Next")}
          {btn("Enter", "Select")}
        </div>
      </div>
    );
  return (
    <div className={"pad " + (phone ? "remote" : "")}>
      {phone && (
        <>
          <div
            className="swipe"
            onPointerMove={(e) => {
              if (e.buttons) look(e.movementX, e.movementY);
            }}
          >
            Swipe to look
          </div>
          <div className="padtop">
            {btn("KeyM", <Map />)}
            {btn("Tab", <Package />)}
            {btn("Escape", <Pause />)}
          </div>
        </>
      )}
      <div
        className="stick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onLostPointerCapture={() => {
          stick(0, 0);
          nub.current!.style.transform = "";
        }}
      >
        <div ref={nub} />
      </div>
      <div className="actions">
        {btn("KeyR", <RefreshCw />)}
        {btn(
          ride === 0 ? "KeyW" : "ShiftLeft",
          ride === 0 ? "Gas" : fly ? "Down" : "Sprint",
        )}
        {btn("Space", ride === 0 ? "Brake" : fly ? "Up" : <ArrowUp />)}
        {btn("KeyF", fly ? "Land" : skills[ride])}
        {btn("KeyE", "Action")}
      </div>
    </div>
  );
}
export function Phone() {
  const [status, setStatus] = useState("Connecting…"),
    [pin, setPin] = useState(""),
    [data, update] = useState({ ride: 0, fly: false, panel: "" }),
    [id, setId] = useState(
      new URLSearchParams(location.search).get("pad") || "",
    );
  useEffect(() => {
    if (!id) {
      setStatus("Enter laptop pairing code");
      return;
    }
    let done = false,
      retry = 0,
      session = id,
      token = sessionStorage.getItem(id);
    function join() {
      const ws = (remote = new WebSocket(url()));
      ws.onopen = () =>
        ws.send(
          JSON.stringify({
            type: "join",
            id: session.startsWith("#") ? "" : session,
            pin: session.slice(1),
            token,
          }),
        );
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.token) {
          session = m.id;
          token = m.token;
          sessionStorage.setItem(id, m.token);
          sessionStorage.setItem(m.id, m.token);
          if (id.startsWith("#"))
            history.replaceState(null, "", "?pad=" + m.id);
          setStatus("Connected");
        }
        if (m.type === "status") update(m);
      };
      ws.onclose = (e) => {
        if (done) return;
        setStatus(
          e.reason || "Reconnecting • check Wi-Fi and network isolation",
        );
        if (e.code !== 4001) retry = window.setTimeout(join, 2000);
      };
    }
    join();
    return () => {
      done = true;
      clearTimeout(retry);
      remote?.close();
    };
  }, [id]);
  return (
    <main className="phone">
      <b>PAKET! • {status}</b>
      {status === "Connected" ? (
        <>
          <Pad {...data} />
          {data.panel && <p>On laptop: {data.panel}</p>}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setId("#" + pin);
          }}
        >
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="6-digit code"
          />
          <button>Pair</button>
        </form>
      )}
      <div className="rotate">Rotate for landscape controls</div>
    </main>
  );
}
