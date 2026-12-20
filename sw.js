/* 딱툴 — 서비스 워커 (홈 화면 추가 조건용 최소 핸들러)
 * 별도 캐시 없이 항상 네트워크의 최신 파일을 그대로 사용합니다. */
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', () => { /* 기본 네트워크 요청을 그대로 사용 */ });
