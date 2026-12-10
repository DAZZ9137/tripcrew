/* 여행크루 J&P 최소 서비스워커: 설치 가능 조건용. 캐시하지 않고 항상 네트워크 사용 */
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('<meta charset=utf-8><p style="font-family:sans-serif;padding:20px">오프라인입니다. 인터넷 연결 후 다시 열어 주세요.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}})))});
