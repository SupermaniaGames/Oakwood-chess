const CACHE_NAME = "oakwood-chess-v16";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./main.js",
  "./clock.js",
  "./storage.js",
  "./multiplayer.js",
  "./leaderboard.js",
  "./firebase-config.js",
  "./bot.js",
  "./analysis.js",
  "./stockfish.js",
  "./vendor/stockfish/stockfish-nnue-16-single.js",
  "./vendor/stockfish/stockfish-nnue-16-single.wasm",
  "./icons/coach_neutral.png",
  "./icons/coach_happy.png",
  "./icons/coach_shocked.png",
  "./icons/coach_thinking.png",
  "./coach-avatar.js",
  "./coach-game.js",
  "./coach.js",
  "./learn-data.js",
  "./learn.js",
  "./analysis-worker.js",
  "./openings.js",
  "./review.js",
  "./voice.js",
  "./puzzles.js",
  "./puzzle-data.js",
  "./sound.js",
  "./manifest.json",
  "./vendor/chess.js",
  "./vendor/peerjs.min.js",
  "./assets/chess-decoration.png",
  "./assets/pieces3d/wp.png",
  "./assets/pieces3d/wn.png",
  "./assets/pieces3d/wb.png",
  "./assets/pieces3d/wr.png",
  "./assets/pieces3d/wq.png",
  "./assets/pieces3d/wk.png",
  "./assets/pieces3d/bp.png",
  "./assets/pieces3d/bn.png",
  "./assets/pieces3d/bb.png",
  "./assets/pieces3d/br.png",
  "./assets/pieces3d/bq.png",
  "./assets/pieces3d/bk.png",
  "./assets/leaves-left.png",
  "./assets/leaves-right.png",
  "./assets/oakwood-logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/credits/boring-games.png",
  "./icons/credits/supermania-games.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_SHELL.map((url) =>
            fetch(url, { cache: "reload" })
              .then((res) => (res.ok ? cache.put(url, res) : undefined)) // never keep a 404 as the offline copy
              .catch(() => {})
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  // Only handle our own static files — let PeerJS signaling, Firebase, and
  // anything else cross-origin go straight to the network untouched.
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  // Network-first: an installed app should always see a fresh deploy when
  // it has a connection. The cache exists purely as an offline fallback —
  // serving it first would mean updates never reach an already-installed
  // app until the browser happened to re-check on its own schedule.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
