import { get, set } from "idb-keyval";
import type { fresh } from "./game";
type Save = ReturnType<typeof fresh>;
type Account = {
  id: string;
  identity: string;
  profile?: Save;
  upload?: (data: Save) => Promise<void>;
  logout?: () => Promise<void>;
};
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
export const configured = Object.values(config).every(Boolean);
let account: Account | undefined,
  chain = Promise.resolve();
async function google(guest?: Save): Promise<Account> {
  const [app, a, f] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
    import("firebase/firestore"),
  ]);
  const fb = app.getApps()[0] || app.initializeApp(config),
    auth = a.getAuth(fb),
    { user } = await a.signInWithPopup(auth, new a.GoogleAuthProvider());
  const logout = () => a.signOut(auth);
  try {
    const identity = user.displayName || user.email || "Courier",
      id = user.uid,
      db = f.getFirestore(fb),
      ref = f.doc(db, "couriers", id),
      remote = (await f.getDocFromServer(ref)).data() as Save | undefined,
      local = await get<Save>(id);
    let revision = remote?.updated || 0,
      profile = remote;
    if (
      local &&
      (!remote ||
        (local.updated !== revision &&
          confirm(
            `Local: ${local.delivered} deliveries (${new Date(local.updated).toLocaleString()}). Cloud: ${remote.delivered} (${new Date(revision).toLocaleString()}). Use local instead of cloud?`,
          )))
    )
      profile = local;
    if (guest) await set("guest", guest);
    if (!profile) profile = guest || (await get("guest"));
    else if (
      guest &&
      !confirm(
        "This Google account already has a career. Open it and keep your guest progress separately?",
      )
    )
      throw Error("Guest profile retained");
    async function upload(data: Save) {
      await f.runTransaction(db, async (tx) => {
        const old = await tx.get(ref);
        if ((old.data()?.updated || 0) !== revision) throw Error("conflict");
        tx.set(ref, data);
      });
      revision = data.updated;
    }
    return { id, profile, identity, upload, logout };
  } catch (error) {
    await logout();
    throw error;
  }
}
export async function load(mode: string, guest?: Save) {
  account =
    mode === "Google"
      ? await google(guest)
      : mode === "Guest"
        ? { id: "guest", identity: "Guest", profile: await get<Save>("guest") }
        : { id: "demo", identity: "Demo" };
  return account;
}
export function persist(
  data: Save,
  cloud: boolean,
  tell: (msg: string) => void,
) {
  if (!account || data.demo) return;
  const { id, upload } = account;
  data.updated = Math.max(data.updated + 1, Date.now());
  const snapshot = structuredClone(data);
  set(id, snapshot).catch(() => tell("Local save unavailable"));
  if (cloud && upload)
    chain = chain
      .then(() => upload(snapshot))
      .catch(() => tell("Cloud conflict or offline • local copy retained"));
}
export async function signOut() {
  const logout = account?.logout;
  account = undefined;
  await chain;
  await logout?.();
}
