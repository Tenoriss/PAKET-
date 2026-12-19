import { createServer } from "vite";
import { WebSocketServer } from "ws";
import { networkInterfaces } from "node:os";
import { randomBytes, randomInt } from "node:crypto";
const app = await createServer({ server: { host: "0.0.0.0" } });
const server = new WebSocketServer({ noServer: true, maxPayload: 1024 }),
  sessions = new Map(),
  attempts = new Map();
app.httpServer.on("upgrade", (req, socket, head) => {
  if (req.url != "/paket-pad") return;
  if (req.headers.origin !== `http://${req.headers.host}`)
    return socket.destroy();
  server.handleUpgrade(req, socket, head, (ws) =>
    server.emit("connection", ws, req),
  );
});
const send = (ws, data) => {
  if (ws?.readyState === 1) ws.send(JSON.stringify(data));
};
server.on("connection", (ws, req) => {
  let s, role;
  const ip = req.socket.remoteAddress;
  ws.alive = true;
  ws.on("pong", () => (ws.alive = true));
  ws.on("message", (raw) => {
    try {
      const m = JSON.parse(raw);
      if (!role) {
        if (m.type === "host") {
          const id = randomBytes(24).toString("hex"),
            pin = String(randomInt(100000, 1000000));
          s = { id, pin, host: ws, expires: Date.now() + 300000 };
          sessions.set(id, s);
          role = "host";
          const lan = Object.values(networkInterfaces())
            .flat()
            .filter((n) => n.family === "IPv4" && !n.internal)
            .map((n) => n.address);
          send(ws, {
            id,
            pin,
            url: `http://${process.env.LAN_IP || lan[0] || "localhost"}:${app.httpServer.address().port}/?pad=`,
          });
          return;
        }
        if (m.type !== "join" || (attempts.get(ip) || 0) > 8)
          return ws.close(4001, "Too many attempts or invalid request");
        const match = m.id
          ? sessions.get(m.id)
          : [...sessions.values()].find((a) => a.pin === m.pin);
        if (
          !match ||
          match.expires < Date.now() ||
          match.phone?.readyState === 1 ||
          (match.token && match.token !== m.token)
        ) {
          attempts.set(ip, (attempts.get(ip) || 0) + 1);
          return ws.close(4001, "Invalid, busy or expired session");
        }
        s = match;
        s.token ??= randomBytes(24).toString("hex");
        s.phone = ws;
        role = "phone";
        s.expires = Infinity;
        send(ws, { token: s.token, id: s.id });
        send(s.host, { online: true });
        return;
      }
      if (
        role === "phone" &&
        s.phone === ws &&
        ["key", "stick", "look"].includes(m.type)
      )
        send(s.host, m);
      if (role === "host" && m.type === "status") send(s.phone, m);
    } catch {
      ws.close(4001, "Invalid input");
    }
  });
  ws.on("close", () => {
    if (role === "host") {
      sessions.delete(s.id);
      s.phone?.close(4001, "Host closed");
    }
    if (role === "phone" && s.phone === ws) {
      send(s.host, { online: false });
      s.expires = Date.now() + 120000;
    }
  });
});
setInterval(() => {
  for (const ws of server.clients) {
    if (!ws.alive) ws.terminate();
    else {
      ws.alive = false;
      ws.ping();
    }
  }
  for (const s of sessions.values())
    if (s.expires < Date.now()) s.host.close(4001, "Session expired");
}, 8000).unref();
setInterval(() => attempts.clear(), 60000).unref();
await app.listen();
app.printUrls();
