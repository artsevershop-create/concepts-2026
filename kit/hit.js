// Счётчик просмотров концепций: после 8 с на видимой странице шлёт в CRM {slug, ключ визита, секунды}. Без cookie.
// Свои заходы не считаем: открыть любую концепцию один раз с ?own=1 — браузер запомнит.
(function () {
  if (location.hostname !== 'artsevershop-create.github.io' || navigator.webdriver) return;
  var m = location.pathname.match(/\/m\/([a-z0-9-]+)\//); if (!m) return;
  try { if (/[?&]own=1\b/.test(location.search)) localStorage.setItem('sx-own', '1'); if (localStorage.getItem('sx-own') === '1') return; } catch (e) {}
  var k = (Math.random().toString(36).slice(2) + '000000').slice(0, 10), secs = 0, sent = false, U = 'https://crm.xn--80aei4aeoy.xn--p1ai/hit.php';
  function send() { try { navigator.sendBeacon(U, JSON.stringify({ s: m[1], k: k, t: secs })); } catch (e) {} }
  setInterval(function () { if (document.visibilityState === 'visible' && ++secs === 8) { sent = true; send(); } }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && sent) send(); });
})();
