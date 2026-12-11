// 美術與打包檔快取（cache-first；檔名或 ?v= 帶版本，更新會換網址）。頁面本身一律走網路，確保拿到最新版。
// 範圍以註冊位置為準，正式伺服器（/）與 GitHub Pages 子路徑（/qunxiong-play/）都適用。
const cacheName = 'qunxiong-art-v2'
const scope = new URL(self.registration.scope).pathname
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('qunxiong-art-') && key !== cacheName).map(key => caches.delete(key))))
    .then(() => self.clients.claim()),
))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (!url.pathname.startsWith(scope + 'art/') && !url.pathname.startsWith(scope + 'assets/') && !url.pathname.startsWith(scope + 'icons/')) return
  // 背景音樂以 Range 分段串流：交給瀏覽器直接處理，不經快取（避免 Safari 無法播放）
  if (event.request.headers.has('range') || url.pathname.startsWith(scope + 'assets/audio/')) return
  event.respondWith(caches.open(cacheName).then(async cache => {
    const cached = await cache.match(event.request)
    if (cached) return cached
    const response = await fetch(event.request)
    if (response.ok) await cache.put(event.request, response.clone())
    return response
  }))
})
