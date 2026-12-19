# PAKET! — Crazy Courier Adventure

Browser 3D game built with Vite, React, TypeScript and Three.js. Use a current browser with WebGL2 and IndexedDB. Node 22.12+ and npm are recommended.

## Start

- `npm ci`, then `npm run dev` for one-device play. `npm run build` creates `dist/`. Serve the whole directory at the site root, including `kirana.jpg` and `mounts.webp` (or `npm run preview`).
- For wireless controllers use `npm run dev:all` instead. See below.
- Guest saves use IndexedDB per browser origin. Preferences are in localStorage. Keep using the same URL and port. Normal profile progress saves periodically and at critical interactions. Use Pause → Save & exit before closing. Demo runs use a separate temporary career, including a horse trial, and end after three deliveries.

## First run

Start as Guest. Accept Market muffins. The hub is the orange square; you start within pickup range. Press E to collect, then E again to open the scanner. Scan and confirm. Ride north to the golden ring, brake, and interact. Hand over, collect any COD payment, then capture and submit proof. Proof is a local simulated snapshot, not sent to a photo service. The timer runs after validation during gameplay, not in menus. Late and damaged orders are worth fewer stars.

W/S throttle or reverse, A/D steer the motorcycle. On foot or with animals use camera-relative WASD. Drag the view and use the mouse wheel to zoom. Space brakes or jumps, Shift sprints, E interacts, F uses a skill, R dismounts or recalls a ride, Q opens the station, M opens the map, Tab opens dispatch, Esc pauses. On dragon: F toggles flight, Space climbs, Shift descends, toggle off to glide down. For a gamepad use the left stick, right stick, A jump, B dismount, X interact, Y skill. In menus use the directional pad and A/B. Controls and layout previews are under Settings → Controls. On a touchscreen use landscape, left stick to move, right-side swipe to look. Switch modes without leaving the game.

Follow the station quest descriptions. Complete special route stops before handing over. The expedition requires an elephant; the egg mission follows the expedition. Hatch and care for the dragon in the station. Earn 100 XP per order; every 200 XP promotes you until Lv 6. Hire office couriers at Lv 4. Scheduled staff runs occur every 60 seconds of active simulation. One starting company vehicle is available. Sorting upgrades extend deadlines and increase fleet revenue. Game time stops while menus are open.

## Dual screen on a trusted LAN

1. On the laptop run `npm run dev:all` (entry point `companion.mjs`). This starts Vite bound to all interfaces and a WebSocket endpoint at `/paket-pad` on the same port. Use the printed **local HTTP URL** on the laptop. Do not expose this development server to the public internet. Only use trusted Wi-Fi: this local connection is not encrypted.
2. Open Controls → Dual Screen. Scan the QR on the phone or visit `http://<laptop LAN IPv4>:<printed port>/?pad=` in a phone browser and enter the six-digit code. Both devices must reach the same server; the phone gets control state, not video. Use Prev/Next and Select to navigate laptop menus.
3. If several adapters exist or the QR shows the wrong address, run `LAN_IP=192.168.x.x npm run dev:all` substituting the laptop's Wi-Fi IPv4 address, or use the manual URL. Allow the printed TCP port on the private firewall profile. Disable guest-network client isolation and check VPN routing. A static remote deployment by itself cannot pair devices; open the locally served game instead.
4. An unused session expires after five minutes. A connected phone retains a reconnect token in that browser tab. Reload the same tab within two minutes after disconnecting. Use New pairing if the phone changed, the tab lost its token, or the session expired. Failed attempts are rate limited. Stop the server with Ctrl+C.

## Optional Firebase

Create a Firebase project, register a Web app, enable Authentication → Google, authorize your game domain (including localhost when testing), and create a Firestore database. In `.env.local` set the following **Web app configuration** and restart/rebuild:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Never put service account keys or private secrets in browser variables. Set Firestore rules to allow only each user's own document, for example:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /couriers/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Use Continue with Google or Profile → Link to Google. Permit popups. A new account can inherit guest data; the original guest save stays local. Existing account data is separate. Firestore transactions check the previous revision and refuse concurrent replacement. If local and remote copies differ on sign-in, review the choice before replacing either. Save & exit signs out. Credentials and a live Firebase project are required for cloud tests; no example credentials are included.

## Home screen music

The home screen loops `public/funny-music.mp3` (a 48-second royalty-free funny-cartoon track, "Marty Gots a Plan" by Kevin MacLeod, incompetech.com, CC BY 4.0). Music starts on the first click or key press (browser autoplay rules), pauses while playing, and follows the mute button and Music volume in Settings.

To use the exact Pixabay song you linked (https://pixabay.com/music/cartoons-funny-funny-music-613328/): open that page in your own browser, click Free Download, then replace `public/funny-music.mp3` with the downloaded file (keep the same filename). No code changes are needed. Pixabay blocks automated downloads with a Cloudflare check, so the exact file cannot be fetched by scripts — a manual download is required.

## Checks

Run `npx tsc --noEmit` and `npm run build`. For automated Chromium checks install `npx playwright install --with-deps chromium`, start `npm run dev:all` on port 5173, and run:

- `node test.mjs` — unconfigured Google fallback, guest delivery with keyboard riding, scanner, proof, map, saved reload, demo horse, responsive views, controller connection and reload. Writes JPG screenshots in the working directory.
- `node systems-test.mjs` — accelerated rule checks across the 12 orders. Moves directly to stops and injects some mission transitions to isolate deadlines, capacity, quest unlocks, bonding, duplicate completion, dragon flight and business revenue.
- `node controller-test.mjs` — same-machine browser clients; PIN rejection and pairing, virtual stick and keyboard relay, control release on disconnect, reconnect and local touch movement.

Real Wi-Fi routing, physical controllers, mobile performance and authenticated Firebase sync require separate hardware or configuration. Headless Chromium isn't a hardware performance benchmark.
