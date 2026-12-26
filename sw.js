// เก็บเฉพาะหน้าครอบ (โลโก้/ไอคอน) ไว้ในเครื่อง เพื่อให้เปิดแอปเร็วและติดตั้งเป็นแอปได้
// ข้อมูลระบบจริงโหลดจาก Google ทุกครั้ง ไม่ถูกเก็บที่นี่
const CACHE = 'nsplus-v10';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'logo.png', 'app-people.png', 'app-cash.png', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;
  // เครือข่ายก่อน (ได้ไฟล์ล่าสุดเสมอ) ถ้าไม่มีเน็ตใช้ของในเครื่อง
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

// ===== แจ้งเตือนการลา (Firebase Cloud Messaging) =====
// แจ้งเตือนที่มาตอนปิดแอป SDK แสดงให้เอง และกดแล้วเปิดลิงก์ ./?open=people
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({ apiKey: 'AIzaSyD_oyT6HXlsgsM6dqcKQsWWsuWCNhWy-H8', authDomain: 'nsplus-push.firebaseapp.com', projectId: 'nsplus-push',
  storageBucket: 'nsplus-push.firebasestorage.app', messagingSenderId: '480939938326', appId: '1:480939938326:web:c5c947a4b97a1989349b37' });
firebase.messaging();
// แจ้งเตือนที่แอปสร้างเอง (ตอนเปิดแอปอยู่) กดแล้วเปิด NS+ People
self.addEventListener('notificationclick', e => {
  const link = e.notification.data && e.notification.data.link;
  if (!link || (e.notification.data && e.notification.data.FCM_MSG)) return;
  e.notification.close();
  e.waitUntil(self.clients.openWindow(link));
});
