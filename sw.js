const CACHE_NAME = 'ios26-browser-v1';
const urlsToCache = [
    './index.html',
    './manifest.json'
];

// Установка Service Worker и кэширование файлов
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Кэш открыт');
                return cache.addAll(urlsToCache);
            })
    );
});

// Активация и очистка старого кэша
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Удаление старого кэша', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Перехват запросов (работа в оффлайне)
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Возвращаем из кэша, если есть, иначе делаем запрос в сеть
                return response || fetch(event.request);
            })
            .catch(() => {
                // В случае ошибки сети можно вернуть оффлайн-страницу
                // Но для простоты вернем главную страницу из кэша
                if (event.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            })
    );
});