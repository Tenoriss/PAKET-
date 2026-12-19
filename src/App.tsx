import { useEffect, useRef, useState } from "react";
import {
  Settings,
  Volume2,
  VolumeX,
  UserRound,
  Gamepad2,
  ChevronRight,
  Pause,
  Package,
  Coins,
  Map,
  Navigation2,
  ScanLine,
} from "lucide-react";
import {
  ui,
  g,
  nearby,
  active,
  action,
  destination,
  distance,
  icons,
  skills,
  input,
  mount,
  objective,
  openPanel,
  patch,
  prefs,
  rank,
  region,
  start,
  tone,
  refresh,
} from "./game";
import { Pad, Phone, phone, setup } from "./controls";
import { Panels, MapView } from "./Panels";
import { scene } from "./scene";
import { startMusic, syncMusic } from "./music";
function Logo() {
  return (
    <div className="logo">
      <svg
        viewBox="0 0 600 238"
        role="img"
        aria-label="PAKET! Crazy Courier Adventure"
      >
        <defs>
          <linearGradient id="sun" x2="0" y2="1">
            <stop stopColor="#fff597" />
            <stop offset=".26" stopColor="#ffe434" />
            <stop offset=".73" stopColor="#ffbc11" />
            <stop offset="1" stopColor="#ff8c0c" />
          </linearGradient>
          <text
            id="word"
            x="58"
            y="168"
            textLength="511"
            lengthAdjust="spacingAndGlyphs"
            fontSize="204"
            letterSpacing="-4"
          >
            PAKET!
          </text>
        </defs>
        <g transform="translate(12 0) skewX(-9)" strokeLinejoin="round">
          <g fill="#14305a" stroke="#fff" strokeWidth="26">
            <use href="#word" y="11" />
            <use href="#word" />
            <path d="M74 165H529L517 222H63Z" />
          </g>
          <g stroke="#122e57" strokeWidth="17">
            <use href="#word" y="12" />
            <use href="#word" />
          </g>
          <use href="#word" y="6" fill="#ec6105" />
          <use href="#word" fill="url(#sun)" />
          <path
            d="M60 172H540L525 227H51Z"
            fill="#132f57"
            stroke="#132f57"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <text
            x="78"
            y="213"
            letterSpacing="1.1"
            fontSize="42"
            textLength="433"
            lengthAdjust="spacingAndGlyphs"
            fill="white"
          >
            CRAZY COURIER ADVENTURE
          </text>
        </g>
      </svg>
      <div className="tag">DELIVER ANYTHING. RIDE EVERYTHING.</div>
    </div>
  );
}
function Google() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285f4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1"
      />
      <path
        fill="#34a853"
        d="M12 23c2.97 0 5.46-.99 7.28-2.65l-3.56-2.77c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.17v2.84A11 11 0 0 0 12 23"
      />
      <path
        fill="#fbbc05"
        d="M5.84 14.1a6.62 6.62 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88z"
      />
      <path
        fill="#ea4335"
        d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.52 10.52 0 0 0 12 1a11 11 0 0 0-9.83 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37"
      />
    </svg>
  );
}
const LEAVES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: -(i * 1.7) % 12,
  dur: 9 + ((i * 13) % 7),
  size: 10 + ((i * 7) % 12),
  sway: (i % 2 ? 1 : -1) * (14 + ((i * 5) % 22)),
  hue: ["#7ed957", "#ffd93d", "#ff9f45", "#ffffff"][i % 4],
}));
const SPARKS = Array.from({ length: 10 }, (_, i) => ({
  left: 52 + ((i * 29) % 44),
  top: 8 + ((i * 17) % 55),
  delay: -(i * 0.9),
  dur: 2.4 + ((i * 3) % 5) * 0.4,
}));

function Home() {
  const [px, setPx] = useState(0);
  const [py, setPy] = useState(0);
  const playing = !prefs.mute;
  return (
    <main
      className="home"
      onPointerMove={(e) => {
        setPx(e.clientX / window.innerWidth - 0.5);
        setPy(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <div
        className="home-bg"
        style={{ transform: `translate(${px * -14}px, ${py * -10}px) scale(1.06)` }}
      />
      <div className="home-sun" />
      <div className="home-cloud c1" />
      <div className="home-cloud c2" />
      <div className="home-cloud c3" />
      <div className="home-leaves" aria-hidden>
        {LEAVES.map((l, i) => (
          <span
            key={i}
            style={
              {
                left: l.left + "%",
                animationDelay: l.delay + "s",
                animationDuration: l.dur + "s",
                width: l.size,
                height: l.size,
                background: l.hue,
                "--sway": l.sway + "px",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="home-sparks" aria-hidden>
        {SPARKS.map((s, i) => (
          <span
            key={i}
            style={{
              left: s.left + "%",
              top: s.top + "%",
              animationDelay: s.delay + "s",
              animationDuration: s.dur + "s",
            }}
          />
        ))}
      </div>
      <div className="tools">
        <button
          className="round"
          title={prefs.mute ? "Unmute" : "Mute"}
          onClick={() => {
            prefs.mute = !prefs.mute;
            localStorage.setItem("paket-prefs", JSON.stringify(prefs));
            syncMusic();
            refresh();
          }}
        >
          {prefs.mute ? <VolumeX /> : <Volume2 />}
          {playing && (
            <span className="eq" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
        <button
          className="round"
          title="Settings"
          onClick={() => openPanel("Settings")}
        >
          <Settings />
        </button>
      </div>
      <div className="menu">
        <Logo />
        <div className="choices">
          <button className="guest" onClick={() => start("Guest")}>
            <UserRound fill="currentColor" />
            Play as Guest
            <ChevronRight />
          </button>
          <button onClick={() => start("Google")}>
            <Google />
            Continue with Google
            <ChevronRight />
          </button>
          <button className="demo" onClick={() => openPanel("Play Demo")}>
            <Gamepad2 />
            Play Demo
            <ChevronRight />
          </button>
        </div>
      </div>
      <footer>
        <span>
          v1.0.0
          <small className="credit">
            Music: Kevin MacLeod (incompetech.com) • Swap public/funny-music.mp3
            for Pixabay #613328
          </small>
        </span>
        <button onClick={() => openPanel("Controls")}>
          <Gamepad2 />
          Controls
        </button>
      </footer>
    </main>
  );
}
function Play() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const stop = scene(ref.current!),
      events = setup(ref.current!);
    return () => {
      stop();
      events();
    };
  }, []);
  const j = active(),
    dest = destination(),
    near = distance() <= 5,
    ang = Math.atan2(dest.x - g.x, g.z - dest.z) - g.yaw,
    hour = (9 + (g.clock / 350) * 24) % 24;
  return (
    <main className="play">
      <canvas ref={ref} />
      <div className="hud">
        <div className="row">
          <button onClick={() => openPanel("Profile")}>
            {g.demo ? "Demo " + g.delivered + "/3" : "Lv " + (rank() + 1)}{" "}
            <Coins color="#ffc62c" />
            {g.cash}
          </button>
          <button title="Pause" onClick={() => openPanel("Paused")}>
            <Pause fill="white" />
          </button>
        </div>
        <button className="mission" onClick={() => openPanel("Dispatch")}>
          <span>
            <Package />
            {j?.title || "Dispatch"}
          </span>
          <small>
            {j
              ? `${objective()} • ${Math.ceil(g.left)}s`
              : "Select a new order"}
          </small>
          {j && (
            <span>
              <Navigation2 style={{ transform: `rotate(${ang}rad)` }} />
              {dest.place} • {Math.round(distance())}m
            </span>
          )}
        </button>
        <small>
          {region()} • {String(Math.floor(hour)).padStart(2, "0")}:
          {String(Math.floor((hour % 1) * 60)).padStart(2, "0")} •{" "}
          {["Sunny", "Rain", "Fog", "Cloudy"][g.weather]}
        </small>
      </div>
      <div className="right">
        <button title="World map" onClick={() => openPanel("World Map")}>
          <MapView mini />
        </button>
        <button
          onClick={() => {
            patch({ selected: g.ride });
            openPanel("Mount Station");
          }}
        >
          {icons[g.ride]} {mount().name} • {Math.ceil(mount().energy)}%
          <small>
            {input.fly ? "Flying • " + Math.ceil(g.y) + "m" : skills[g.ride]}
            {input.cool > 0 ? " · " + Math.ceil(input.cool) + "s" : " · Ready"}
          </small>
        </button>
        {prefs.mode === 2 && (
          <small>{ui.getState().link || "Pair in Controls"}</small>
        )}
      </div>
      {prefs.mode === 1 ? (
        <Pad ride={g.ride} fly={input.fly} />
      ) : (
        <div className="hints">
          WASD Move　 Drag Look　 Shift Sprint　 Space{" "}
          {g.ride ? "Jump" : "Brake"}　 E Act　 F Skill　 R Ride　 Q Station　{" "}
          <Map size={15} /> M　 Tab Orders
        </div>
      )}
      {(!j || near || nearby()) && (
        <button className="primary interact" onClick={() => action("KeyE")}>
          <ScanLine />
          {prefs.mode === 0 ? "E · " : ""}
          {nearby() && !near
            ? "Talk to " + nearby()?.name.split(" ")[0]
            : objective()}
        </button>
      )}
      {prefs.mode === 1 && (
        <div className="rotate">Rotate for landscape controls</div>
      )}
    </main>
  );
}
export default function App() {
  const s = ui();
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.code === "Escape" && ui.getState().screen === "Home") openPanel("");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  useEffect(() => {
    syncMusic();
  }, [s.screen, prefs.mute, prefs.music]);
  useEffect(() => {
    const kick = () => startMusic();
    window.addEventListener("pointerdown", kick, { once: true });
    window.addEventListener("keydown", kick, { once: true });
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
  }, []);
  if (phone) return <Phone />;
  return (
    <div
      onClickCapture={(e) => {
        if ((e.target as Element).closest("button")) tone(520, 0.06);
      }}
    >
      {s.screen === "Home" ? <Home /> : <Play />}
      {s.panel && <Panels key={s.panel} />}{" "}
      {s.message && <div className="toast">{s.message}</div>}
    </div>
  );
}
