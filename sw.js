const CACHE_NAME = "zchat-futuristic-v1";
const ASSETS = [
    "./",
    "./index.html",
    "./css/variables.css",
    "./css/reset.css",
    "./css/global.css",
    "./css/animations.css",
    "./css/splash.css",
    "./css/login.css",
    "./css/register.css",
    "./css/dashboard.css",
    "./css/chat.css",
    "./css/sidebar.css",
    "./css/profile.css",
    "./css/settings.css",
    "./css/responsive.css",
    "./js/app.js"
];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") {
        return;
    }
    event.respondWith(
        caches.match(event.request).then((cached) => {
            if (cached) {
                return cached;
            }
            return fetch(event.request).then((response) => {
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                return response;
            }).catch(() => caches.match("./index.html"));
        })
    );
});
