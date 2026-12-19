// Home-screen background music.
// The bundled track is a royalty-free funny-cartoon loop (Kevin MacLeod,
// incompetech.com, CC BY 4.0). To use the exact Pixabay song you linked
// (https://pixabay.com/music/cartoons-funny-funny-music-613328/), download
// it from Pixabay and replace public/funny-music.mp3 with that file —
// no code changes needed.
import { prefs, ui } from "./game";

const SRC = "/funny-music.mp3";
let audio: HTMLAudioElement | null = null;
let started = false;

function ensure(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
  }
  return audio;
}

export function musicVolume(): number {
  if (prefs.mute) return 0;
  const v = prefs.music > 0 ? prefs.music : 30;
  return Math.min(1, v / 100);
}

export function syncMusic() {
  const el = ensure();
  const onHome = ui.getState().screen === "Home";
  const target = onHome ? musicVolume() : 0;
  el.volume = target;
  if (onHome && target > 0 && el.paused) {
    el.play().catch(() => {
      /* Autoplay blocked until first interaction — startMusic() retries. */
    });
  } else if (!onHome && !el.paused) {
    el.pause();
  }
}

// Browsers require a user gesture before audio can start. Call this on the
// first pointer/key interaction anywhere in the app.
export function startMusic() {
  if (started) return;
  started = true;
  syncMusic();
}

export function stopMusic() {
  audio?.pause();
}
