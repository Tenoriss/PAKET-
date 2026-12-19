import {
  g,
  state,
  refresh,
  input,
  save,
  destination,
  jobs,
  roads,
  icons,
  tell,
  update,
  patch,
  active,
  stop,
} from "./game";
// Canvas navigation view only for devices where WebGL2 context creation fails.
export function compatibility(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) {
    tell("Canvas unavailable • enable browser graphics acceleration");
    return () => {};
  }
  tell("WebGL2 unavailable • using overhead navigation view");
  const solid = (x: number, z: number, y = g.y) =>
    Math.abs(x) > 137 ||
    Math.abs(z) > 137 ||
    (y < 1 &&
      Math.abs(x - 60) < 4 &&
      Math.abs(z - 40 * Math.round(z / 40)) > 5) ||
    (x < 20 &&
      Math.abs(x - 40 * Math.round(x / 40)) > 7 &&
      Math.abs(z - 40 * Math.round(z / 40)) > 7 &&
      y < 6);
  let last = 0,
    frame = 0,
    refreshTime = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const delta = now - last;
    if (delta < 33) return;
    last = now;
    if (!c || (state().panel && refreshTime)) return;
    if (!state().panel) update(Math.min(delta / 1000, 0.09), solid);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const size = Math.min(w, h) / (input.zoom * 9 + g.y * 2),
      p = destination();
    c.fillStyle = "#487d64";
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h * 0.6);
    c.scale(size, size);
    c.rotate(-g.yaw);
    c.translate(-g.x, -g.z);
    c.fillStyle = "#91c858";
    c.fillRect(-140, -140, 280, 280);
    c.fillStyle = "#5ca35d";
    c.fillRect(20, -140, 120, 120);
    c.fillStyle = "#57b9e7";
    c.fillRect(56, -140, 8, 280);
    for (const r of roads) {
      c.fillStyle = "#737c88";
      c.fillRect(-140, r - 5, 160, 10);
      c.fillStyle = "#c39b66";
      c.fillRect(20, r - 5, 120, 10);
      c.fillStyle = r > 0 ? "#c39b66" : "#737c88";
      c.fillRect(r - 5, -140, 10, 280);
      c.fillStyle = "white";
      for (let j = -135; j < 140; j += 6) {
        c.fillRect(j, r - 0.12, 3, 0.24);
        c.fillRect(r - 0.12, j, 0.24, 3);
      }
    }
    for (let x = -100; x < 120; x += 40)
      for (let z = -100; z < 120; z += 40) {
        if (x < 20) {
          c.fillStyle = "#ffdc97";
          c.fillRect(x - 13, z - 13, 26, 26);
          c.fillStyle = "#d65c37";
          c.fillRect(x - 12, z - 11, 24, 20);
        } else {
          for (let i = 0; i < 18; i++) {
            c.fillStyle = i % 2 ? "#4f994e" : "#38745a";
            c.beginPath();
            c.arc(
              x + 12 * Math.sin(i * 4),
              z + 11 * Math.cos(i * 7),
              2.8,
              0,
              7,
            );
            c.fill();
          }
        }
      }
    c.fillStyle = "#264d76";
    for (const j of jobs) c.fillRect(j.x - 1, j.z - 1, 2, 2);
    c.strokeStyle = "#ffcf14";
    c.lineWidth = 0.45;
    c.beginPath();
    c.arc(p.x, p.z, 3, 0, 7);
    c.stroke();
    if (active() && g.step === 2 && !stop()) {
      c.font = "3px sans-serif";
      c.fillText("🙋", p.x, p.z);
    }
    c.restore();
    c.save();
    c.translate(w / 2, h * 0.6);
    c.rotate(g.face - g.yaw);
    c.textAlign = "center";
    c.font = "bold 25px sans-serif";
    c.fillStyle = "#06284b";
    c.fillText("▲", 0, -24);
    c.font = "38px sans-serif";
    c.fillText(icons[g.ride], 0, 14);
    c.restore();
    if (now - refreshTime > 105) {
      refreshTime = now;
      refresh();
    }
  }
  const proof = () => patch({ proof: canvas.toDataURL("image/jpeg", 0.6) }),
    onHide = () => save(true);
  window.addEventListener("proof", proof);
  window.addEventListener("pagehide", onHide);
  const timer = setInterval(() => save(true), 10000);
  tick(performance.now());
  return () => {
    cancelAnimationFrame(frame);
    clearInterval(timer);
    window.removeEventListener("proof", proof);
    window.removeEventListener("pagehide", onHide);
  };
}
