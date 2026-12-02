/* «Мерзлотник»: каталог с фильтром, корзина (localStorage), сцена «от тундры до стола», оформление заказа. Ничего не отправляет. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, R = !!K.REDUCED;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var rub = function (n) { return n.toLocaleString("ru-RU") + " ₽"; };

  /* ---------- данные (вымышленные) ---------- */
  var G = {
    fish: '<path d="M14 50c18-22 58-26 86-6l18-14-4 20 4 20-18-14c-28 20-68 16-86-6z"/><circle cx="34" cy="46" r="2.4" class="g-fill"/><path class="g-acc" d="M58 34c-4 8-4 16 0 24M72 33c-3 8-3 18 0 26"/>',
    fillet: '<path d="M16 58c10-22 40-30 70-26 14 2 22 8 26 14-6 10-20 16-38 18-24 2-46 2-58-6z"/><path class="g-acc" d="M40 44c4 6 4 14 0 20M56 40c5 8 5 18 0 26M72 38c5 8 5 18 0 26"/>',
    curl: '<path d="M20 60c10-24 34-28 44-14S50 70 40 58"/><path d="M60 62c10-24 34-28 44-14S90 72 80 60"/><path class="g-acc" d="M14 72h100"/><circle cx="96" cy="26" r="3" class="g-fill"/>',
    salt: '<path d="M22 38h84v32H22z"/><path d="M22 38c16-12 68-12 84 0"/><path class="g-acc" d="M38 54h52M38 62h34"/>',
    loin: '<path d="M18 56c0-18 22-28 46-28s46 10 46 28-22 18-46 18-46 0-46-18z"/><path class="g-acc" d="M40 48c8-6 40-6 48 0"/><circle cx="64" cy="58" r="4" class="g-fill"/>',
    rack: '<path d="M18 62c4-16 26-24 46-24s42 8 46 24"/><path d="M18 62h92"/><path class="g-acc" d="M34 50V22M50 44V18M66 42V16M82 44V18M98 50V22"/>',
    mince: '<circle cx="64" cy="50" r="26"/><path class="g-acc" d="M50 42c6 4 10 2 14-2s10-4 14 2M48 54c6 4 12 2 16-2s10-2 14 2"/>',
    sausage: '<path d="M22 62c0-10 12-20 34-24s44 0 50 8"/><path d="M22 62c4 6 16 8 34 4s40-12 50-20"/><circle cx="44" cy="54" r="2" class="g-fill"/><circle cx="62" cy="50" r="2" class="g-fill"/><circle cx="80" cy="47" r="2" class="g-fill"/><path class="g-acc" d="M106 46l8-6"/>',
    berry: '<circle cx="48" cy="54" r="12"/><circle cx="72" cy="50" r="12"/><circle cx="60" cy="34" r="11"/><path class="g-acc" d="M60 23c4-8 12-12 22-12"/><circle cx="48" cy="54" r="2" class="g-fill"/><circle cx="72" cy="50" r="2" class="g-fill"/>',
    cloud: '<circle cx="64" cy="48" r="22"/><circle cx="56" cy="40" r="5" class="g-fill"/><circle cx="70" cy="40" r="5" class="g-fill"/><circle cx="63" cy="52" r="5" class="g-fill"/><circle cx="52" cy="54" r="5" class="g-fill"/><circle cx="74" cy="54" r="5" class="g-fill"/><path class="g-acc" d="M64 26c0-8 6-14 14-16"/>',
    box: '<path d="M20 34h88v38H20z"/><path d="M20 34l12-14h64l12 14"/><path class="g-acc" d="M52 20v14M76 20v14M44 52h40"/><circle cx="64" cy="52" r="7"/>'
  };
  var P = [
    { id: "mux", c: "fish", tag: "Рыба", n: "Муксун целый", d: "Обская рыба, свежемороженая. Для строганины, ухи и запекания.", pack: "тушка 1,5–2 кг", p: 3290, g: "fish" },
    { id: "nel", c: "fish", tag: "Рыба", n: "Нельма, филе", d: "Белое плотное мясо без костей. Хороша слабосолёной и на гриле.", pack: "800 г", p: 2690, g: "fillet" },
    { id: "shch", c: "fish", tag: "Рыба", n: "Щекур целый", d: "Он же чир. Жирный и нежный — классика северной ухи.", pack: "тушка ~1,2 кг", p: 1790, g: "fish" },
    { id: "strog", c: "fish", tag: "Рыба", n: "Строганина из муксуна", d: "Уже нарезана стружкой и заморожена. Подавать сразу, с солью и перцем.", pack: "300 г", p: 990, g: "curl" },
    { id: "salt", c: "fish", tag: "Рыба", n: "Муксун слабосолёный", d: "Сухой посол, только соль и сахар. Ломтики на вакууме.", pack: "250 г", p: 760, g: "salt" },
    { id: "loin", c: "deer", tag: "Оленина", n: "Вырезка оленя", d: "Самая нежная часть. Стейки средней прожарки за 6 минут.", pack: "500 г", p: 1650, g: "loin" },
    { id: "rack", c: "deer", tag: "Оленина", n: "Корейка на кости", d: "Для запекания целиком или каре на углях.", pack: "~1 кг", p: 2400, g: "rack" },
    { id: "mince", c: "deer", tag: "Оленина", n: "Фарш из оленины", d: "Без добавок. Для пельменей, котлет и болоньезе.", pack: "500 г", p: 690, g: "mince" },
    { id: "saus", c: "deer", tag: "Оленина", n: "Колбаса сыровяленая", d: "Оленина, соль, можжевельник. Вялится 30 дней.", pack: "200 г", p: 840, g: "sausage" },
    { id: "lingon", c: "berry", tag: "Ягоды", n: "Брусника", d: "Ручной сбор, шоковая заморозка. Для морса и соуса к оленине.", pack: "1 кг", p: 590, g: "berry" },
    { id: "cloud", c: "berry", tag: "Ягоды", n: "Морошка", d: "Редкая ягода тундры, медово-кислая. Для варенья и десертов.", pack: "500 г", p: 890, g: "cloud" },
    { id: "blue", c: "berry", tag: "Ягоды", n: "Голубика", d: "Крупная, сладкая, без сахара. В смузи и выпечку.", pack: "1 кг", p: 720, g: "berry" },
    { id: "set", c: "fish", tag: "Набор", n: "Набор «Строганинный»", d: "Муксун, нельма, брусника, соль с травами и карточка с рецептами.", pack: "≈ 3,5 кг", p: 5900, g: "box" }
  ];
  var BY = {}; P.forEach(function (x) { BY[x.id] = x; });
  var FREE = 7000;

  /* ---------- корзина ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem("mz-cart")) || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (k) { if (!BY[k] || !(cart[k] > 0)) delete cart[k]; });
  function save() { try { localStorage.setItem("mz-cart", JSON.stringify(cart)); } catch (e) {} }
  function goods() { return Object.keys(cart).reduce(function (s, k) { return s + BY[k].p * cart[k]; }, 0); }
  function count() { return Object.keys(cart).reduce(function (s, k) { return s + cart[k]; }, 0); }
  function setQty(id, q) { if (q > 0) cart[id] = Math.min(q, 20); else delete cart[id]; save(); renderCart(); }

  function renderCart() {
    var n = count(), g = goods();
    $$("[data-cart-count]").forEach(function (e) { e.textContent = n; });
    $$("[data-cart-open].cart-btn").forEach(function (b) { b.classList.toggle("has", n > 0); b.setAttribute("aria-label", "Корзина, товаров: " + n); });
    $$("[data-sum]").forEach(function (ul) {
      ul.textContent = "";
      Object.keys(cart).forEach(function (id) {
        var x = BY[id], li = d.createElement("li");
        li.innerHTML = '<span class="sum-n"><b></b><small></small></span><span class="qty"><button type="button" data-q="-1" aria-label="Уменьшить">−</button><output class="num"></output><button type="button" data-q="1" aria-label="Увеличить">+</button></span><span class="sum-p num"></span>';
        li.querySelector("b").textContent = x.n; li.querySelector("small").textContent = x.pack + " · " + rub(x.p);
        li.querySelector("output").textContent = cart[id]; li.querySelector(".sum-p").textContent = rub(x.p * cart[id]);
        $$("[data-q]", li).forEach(function (b) { b.dataset.id = id; b.setAttribute("aria-label", (b.dataset.q > 0 ? "Добавить: " : "Убрать: ") + x.n); });
        ul.appendChild(li);
      });
    });
    $$("[data-sum-empty]").forEach(function (p) { p.hidden = n > 0; });
    $$("[data-t-goods]").forEach(function (e) { e.textContent = rub(g); });
    $$("[data-free]").forEach(function (e) {
      if (!n) { e.textContent = ""; return; }
      var left = FREE - g;
      e.innerHTML = (left > 0 ? "До бесплатной доставки " + rub(left) : "Доставка бесплатная") + '<span class="bar"><i style="transform:scaleX(' + Math.min(1, g / FREE).toFixed(3) + ')"></i></span>';
    });
    $$("[data-add]").forEach(function (b) { var q = cart[b.dataset.add]; b.classList.toggle("is-in", !!q); b.querySelector("span").textContent = q ? "В корзине · " + q : "В корзину"; });
    totals();
  }
  d.addEventListener("click", function (e) {
    var q = e.target.closest("[data-q]"); if (!q) return;
    setQty(q.dataset.id, (cart[q.dataset.id] || 0) + +q.dataset.q);
    var again = $('[data-id="' + q.dataset.id + '"][data-q="' + q.dataset.q + '"]', q.closest("[data-sum]")); if (again) again.focus();
  });

  /* ---------- каталог ---------- */
  var grid = $("[data-grid]");
  P.forEach(function (x) {
    var li = d.createElement("li"); li.className = "card"; li.dataset.c = x.c;
    li.innerHTML = '<div class="card-top"><span class="card-tag"></span><span class="card-temp">−18&nbsp;°C</span></div><div class="card-glyph"><svg viewBox="0 0 128 84" aria-hidden="true">' + G[x.g] + '</svg></div><h3></h3><p class="card-d"></p><div class="card-f"><span class="card-p"><b class="num"></b><small></small></span><button type="button" class="add"><i aria-hidden="true">+</i><span>В корзину</span></button></div>';
    li.querySelector(".card-tag").textContent = x.tag; li.querySelector("h3").textContent = x.n; li.querySelector(".card-d").textContent = x.d;
    li.querySelector(".card-p b").textContent = rub(x.p); li.querySelector(".card-p small").textContent = x.pack;
    var b = li.querySelector(".add"); b.dataset.add = x.id; b.setAttribute("aria-label", "Добавить в корзину: " + x.n + ", " + x.pack + ", " + rub(x.p));
    grid.appendChild(li);
  });
  $$("[data-n]").forEach(function (e) { var c = e.dataset.n; e.textContent = P.filter(function (x) { return c === "all" || x.c === c; }).length; });
  $$("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.filter;
      $$("[data-filter]").forEach(function (b) { var on = b === btn; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
      var cards = $$(".card", grid);
      if (R) { cards.forEach(function (c) { c.hidden = f !== "all" && c.dataset.c !== f; }); return; }
      cards.forEach(function (c) { c.classList.add("out"); });
      setTimeout(function () {
        cards.forEach(function (c) { c.hidden = f !== "all" && c.dataset.c !== f; });
        var shown = cards.filter(function (c) { return !c.hidden; });
        shown.forEach(function (c, i) { setTimeout(function () { c.classList.remove("out"); }, 40 + i * 45); });
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }, 260);
    });
  });
  grid.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    var id = b.dataset.add; setQty(id, (cart[id] || 0) + 1);
    toast("«" + BY[id].n + "» в корзине");
    fly(b);
  });
  function fly(from) {
    var to = window.innerWidth > 900 ? $(".cart-btn") : $(".mbar .btn"), cb = $(".cart-btn");
    if (R || !window.gsap || !to) return;
    var a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), f = d.createElement("i");
    f.className = "fly"; f.textContent = "+"; d.body.appendChild(f);
    var x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = z.left + z.width / 2, y1 = z.top + z.height / 2;
    gsap.set(f, { x: x0, y: y0 });
    gsap.timeline({ onComplete: function () { f.remove(); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); } })
      .to(f, { x: x1, duration: .75, ease: "power2.inOut" }, 0)
      .to(f, { y: Math.min(y0, y1) - 120, duration: .32, ease: "power2.out" }, 0)
      .to(f, { y: y1, duration: .43, ease: "power2.in" }, .32)
      .to(f, { scale: .5, opacity: .3, duration: .2 }, .58);
  }
  var tt; function toast(t) { var e = $(".toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove("on"); }, 2200); }

  /* ---------- шторка корзины ---------- */
  var dr = $("#cart"), drIn = $(".drawer-in", dr), opener = null;
  function openCart(btn) {
    opener = btn; dr.hidden = false; $(".toast").classList.remove("on"); requestAnimationFrame(function () { dr.classList.add("open"); });
    root.style.overflow = "hidden"; if (K.lenis) K.lenis.stop(); drIn.focus();
  }
  function closeCart(go) {
    dr.classList.remove("open"); root.style.overflow = ""; if (K.lenis) K.lenis.start();
    setTimeout(function () { dr.hidden = true; }, R ? 0 : 450);
    if (!go && opener) opener.focus();
  }
  $$("[data-cart-open]").forEach(function (b) { b.addEventListener("click", function () { openCart(b); }); });
  $$("[data-cart-close]", dr).forEach(function (b) { b.addEventListener("click", function (e) {
    if (b.hasAttribute("data-to-order")) { e.preventDefault(); closeCart(true); var t = $("#order"); if (K.lenis) K.lenis.scrollTo(t, { offset: -70 }); else t.scrollIntoView(); var oh = $("#order-h"); oh.setAttribute("tabindex", "-1"); setTimeout(function () { oh.focus({ preventScroll: true }); }, 600); return; }
    closeCart();
  }); });
  d.addEventListener("keydown", function (e) {
    if (dr.hidden) return;
    if (e.key === "Escape") return closeCart();
    if (e.key !== "Tab") return;
    var f = $$("button,a[href],input,select", drIn).filter(function (x) { return x.offsetParent; }); if (!f.length) return;
    if (e.shiftKey && (d.activeElement === f[0] || d.activeElement === drIn)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- календарь сезонов ---------- */
  var MO = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
  var SEA = [["Муксун", [1, 2, 3, 10, 11, 12], "var(--spruce)"], ["Нельма", [6, 7, 8, 9, 10], "var(--spruce)"], ["Щекур", [9, 10, 11, 12], "var(--spruce)"], ["Оленина", [11, 12, 1], "var(--berry)"], ["Брусника", [8, 9], "var(--cloud)"], ["Морошка", [7, 8], "var(--cloud)"], ["Голубика", [8, 9], "var(--cloud)"]];
  var now = new Date().getMonth() + 1, cal = $(".cal");
  $$(".cal-mo span[role=columnheader]")[now].classList.add("now");
  SEA.forEach(function (s) {
    var row = d.createElement("div"); row.className = "cal-row"; row.setAttribute("role", "row");
    var h = d.createElement("span"); h.className = "cal-name"; h.setAttribute("role", "rowheader"); h.textContent = s[0]; row.appendChild(h);
    for (var m = 1; m <= 12; m++) {
      var c = d.createElement("span"), on = s[1].indexOf(m) > -1; c.setAttribute("role", "cell");
      c.className = "cal-c" + (on ? " on" : "") + (m === now ? " now" : ""); c.style.setProperty("--c", s[2]); c.style.setProperty("--k", m);
      c.innerHTML = '<span class="sr">' + (on ? "новый сезон" : "из запаса") + "</span>"; row.appendChild(c);
    }
    cal.appendChild(row);
  });
  $("[data-month]").textContent = MO[now - 1];
  var fresh = SEA.filter(function (s) { return s[1].indexOf(now) > -1; }).map(function (s) { return s[0].toLowerCase(); });
  $("[data-fresh]").textContent = fresh.length ? "свежие партии — " + fresh.join(", ") : "всё из запаса прошлого сезона";
  if (R) cal.classList.add("in"); else if (K.onView) K.onView(cal, function (v) { if (v) cal.classList.add("in"); }, { threshold: .3 });
  root.classList.add("anim");

  /* ---------- форма заказа ---------- */
  var F = $("[data-order]"), way = function () { return (F.querySelector("[name=way]:checked") || {}).value || ""; };
  var ship = $("[data-ship]"), dt = new Date(); dt.setHours(12);
  for (var i = 1, k = 0; k < 4 && i < 30; i++) {
    var x = new Date(dt.getTime() + i * 864e5), wd = x.getDay();
    if (wd === 2 || wd === 5) { var o = d.createElement("option"); o.textContent = x.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" }); ship.appendChild(o); k++; }
  }
  function delivery() {
    var w = way(); if (w.indexOf("Самовывоз") === 0) return 0;
    var opt = $("[data-city]").selectedOptions[0]; if (!opt || !opt.dataset.p) return null;
    if (goods() >= FREE) return 0;
    return +opt.dataset.p - (w.indexOf("Пункт") === 0 ? 100 : 0);
  }
  function totals() {
    if (!F) return; var dv = delivery(), g = goods();
    $("[data-t-del]").textContent = dv === null ? "выберите город" : dv === 0 ? "бесплатно" : rub(dv);
    $("[data-t-all]").textContent = rub(g + (dv || 0));
  }
  function syncWay() {
    var pick = way().indexOf("Самовывоз") === 0, a = $("[data-addr]");
    a.hidden = pick; $$("input,select", a).forEach(function (e) { e.disabled = pick; });
    $("[name=address]").placeholder = way().indexOf("Пункт") === 0 ? "Адрес пункта выдачи или ближайшая улица" : "Улица, дом, квартира";
    totals();
  }
  F.addEventListener("change", function (e) { if (e.target.name === "way") syncWay(); if (e.target.name === "city") totals(); clearErr(e.target.name); });

  /* маска телефона: +7 (XXX) XXX-XX-XX */
  var ph = $("[name=phone]");
  function fmt(v) {
    var n = v.replace(/\D/g, ""); if (n[0] === "8") n = "7" + n.slice(1); if (n && n[0] !== "7") n = "7" + n; n = n.slice(0, 11);
    if (!n) return ""; var r = "+7";
    if (n.length > 1) r += " (" + n.slice(1, 4); if (n.length >= 4) r += ")";
    if (n.length > 4) r += " " + n.slice(4, 7); if (n.length > 7) r += "-" + n.slice(7, 9); if (n.length > 9) r += "-" + n.slice(9, 11);
    return r;
  }
  ph.addEventListener("input", function () { ph.value = fmt(ph.value); });
  ph.addEventListener("focus", function () { if (!ph.value) ph.value = "+7 ("; });
  ph.addEventListener("blur", function () { if (ph.value.replace(/\D/g, "").length <= 1) ph.value = ""; });
  F.addEventListener("input", function (e) { clearErr(e.target.name); });

  function err(name, msg) { var e = $('[data-err="' + name + '"]', F); if (e) e.textContent = msg; var fl = F.elements[name]; if (fl && fl.closest) { var fd = fl.closest(".field"); if (fd) fd.classList.add("bad"); fl.setAttribute && fl.setAttribute("aria-invalid", "true"); } }
  function clearErr(name) { if (!name) return; var e = $('[data-err="' + name + '"]', F); if (e) e.textContent = ""; var fl = F.elements[name]; if (fl && fl.closest) { var fd = fl.closest(".field"); if (fd) fd.classList.remove("bad"); fl.removeAttribute && fl.removeAttribute("aria-invalid"); } if (name === "q") clearErr("cart"); }
  $$("[data-err]", F).forEach(function (e) { var fl = F.elements[e.dataset.err]; if (fl && fl.setAttribute && e.id === "") { e.id = "err-" + e.dataset.err; fl.setAttribute("aria-describedby", e.id); } });

  F.addEventListener("submit", function (e) {
    e.preventDefault(); var bad = [];
    ["cart", "city", "address", "name", "phone", "email", "agree"].forEach(clearErr);
    if (!count()) { err("cart", "Добавьте в корзину хотя бы один продукт."); bad.push($("#catalog .cat")); }
    if (way().indexOf("Самовывоз") !== 0) {
      if (!F.elements.city.value) { err("city", "Выберите город доставки."); bad.push(F.elements.city); }
      if (F.elements.address.value.trim().length < 5) { err("address", "Укажите улицу и дом."); bad.push(F.elements.address); }
    }
    if (F.elements.name.value.trim().length < 2) { err("name", "Как к вам обращаться?"); bad.push(F.elements.name); }
    if (ph.value.replace(/\D/g, "").length !== 11) { err("phone", "Нужен номер из 10 цифр после +7."); bad.push(ph); }
    var em = F.elements.email.value.trim(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err("email", "Проверьте адрес почты, например name@mail.ru."); bad.push(F.elements.email); }
    if (!F.elements.agree.checked) { err("agree", "Без согласия мы не сможем передать заказ курьеру."); bad.push(F.elements.agree); }
    if (bad.length) { var first = bad[0]; if (first.closest("#catalog")) { $('[data-err="cart"]').scrollIntoView({ block: "center" }); } else first.focus(); return; }

    var no = "МЗ-" + String(Date.now()).slice(-5), list = $("[data-fin-list]"), dv = delivery(), rows = [
      ["Номер", no], ["Состав", Object.keys(cart).map(function (k) { return BY[k].n + " × " + cart[k]; }).join("; ")],
      ["Получение", way() + (way().indexOf("Самовывоз") === 0 ? "" : ", " + F.elements.city.value + ", " + F.elements.address.value.trim())],
      ["Отгрузка", ship.value], ["Контакты", F.elements.name.value.trim() + ", " + ph.value], ["Сумма", rub(goods() + (dv || 0))]];
    list.textContent = ""; rows.forEach(function (r) { var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; list.append(a, b); });
    $("[data-fin-no]").textContent = no;
    F.classList.add("sent"); var dn = $("[data-fin]");
    cart = {}; save(); renderCart(); if (window.ScrollTrigger) ScrollTrigger.refresh();
    var y = dn.getBoundingClientRect().top + scrollY - 100;
    if (K.lenis) K.lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
    dn.focus({ preventScroll: true });
    if (!R && window.gsap) gsap.fromTo(".done-seal", { scale: 1.6, rotate: -25, opacity: 0 }, { scale: 1, rotate: -8, opacity: 1, duration: .7, ease: "back.out(2)" });
  });
  $("[data-again]").addEventListener("click", function () { F.classList.remove("sent"); F.reset(); syncWay(); $("#catalog").scrollIntoView({ behavior: R ? "auto" : "smooth" }); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  syncWay(); renderCart();

  /* ---------- стоп-кран анимации ---------- */
  var still = $("[data-still]");
  still.addEventListener("click", function () {
    K.still = !K.still; root.classList.toggle("still", K.still); still.textContent = K.still ? "Включить анимацию" : "Остановить анимацию";
    if (window.gsap) gsap.globalTimeline.paused(K.still); d.dispatchEvent(new Event("kit:still"));
  });

  setTimeout(function () { $(".kit-tag").classList.add("off"); }, 6000);

  /* ---------- прогресс чтения ---------- */
  var pg = $(".progress i"), tick = false;
  addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; pg.style.transform = "scaleX(" + (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }); }, { passive: true });

  /* ---------- курсор-клеймо ---------- */
  if (K.FINE && !R) {
    var cu = $(".cur"), cx = -99, cy = -99, tx = -99, ty = -99, darks = $$("[data-theme=night]");
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; var t = e.target;
      cu.classList.toggle("add", !!t.closest("[data-add]"));
      cu.classList.toggle("link", !t.closest("[data-add]") && !!t.closest("a,button,summary,label,select,input,textarea"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { cu.classList.add("hide"); }); d.addEventListener("pointerenter", function () { cu.classList.remove("hide"); });
    (function loop() { cx += (tx - cx) * .28; cy += (ty - cy) * .28; cu.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; requestAnimationFrame(loop); })();
    setInterval(function () { cu.classList.toggle("on-dark", darks.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= ty && r.bottom >= ty; })); }, 200);
  }

  /* ---------- hero: вход ---------- */
  var seal = $(".hero-seal");
  if (!R && window.gsap) {
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".hero-ph img", { scale: 1.14, duration: 2.6, ease: "power2.out" }, 0)
      .from(".hero .eyebrow span", { y: 14, opacity: 0, duration: .8, stagger: .08 }, .25)
      .from(".h1 .ln>span", { yPercent: 108, duration: 1.2, stagger: .14 }, .4)
      .from(".hero .lead", { y: 20, opacity: 0, duration: 1 }, 1)
      .from(".hero .cta>*", { y: 20, opacity: 0, duration: .9, stagger: .1 }, 1.2)
      .from(".hero-facts li", { y: 16, opacity: 0, duration: .8, stagger: .08 }, 1.45)
      .from(seal, { scale: 1.7, rotate: -40, opacity: 0, duration: .9, ease: "back.out(1.6)" }, 1.8)
      .from(".hero-frost", { opacity: 0, duration: 1.6 }, 1.6);
    gsap.to(".hero-ph img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".ticker-in", { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".ticker", start: "top bottom", end: "bottom top", scrub: 1 } });
  }

  /* ---------- сигнатурная сцена: от тундры до стола ---------- */
  var path = $(".path"), track = $(".track"), sts = $$(".st", track), tEl = $("[data-temp]"), hEl = $("[data-hours]");
  var T = sts.map(function (s) { return +s.dataset.t; }), H = sts.map(function (s) { return +s.dataset.h; });
  function sign(v) { return v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0"; }
  function setScene(p) {
    var f = p * (sts.length - 1), i = Math.min(sts.length - 2, Math.floor(f)), u = f - i;
    var t = Math.round(T[i] + (T[i + 1] - T[i]) * u), h = Math.round(H[i] + (H[i + 1] - H[i]) * u);
    var on = Math.round(f);
    sts.forEach(function (s, k) { s.classList.toggle("is-on", k === on); });
    tEl.textContent = sign(t); hEl.textContent = h; tEl.parentNode.classList.toggle("cold", t < 0);
    
    path.style.setProperty("--rp", p.toFixed(3));
    path.style.setProperty("--frost", (Math.max(0, 1 - Math.abs(f - 2)) * .22).toFixed(3));
  }
  if (R || !window.gsap || !window.ScrollTrigger) { path.classList.add("static"); sts.forEach(function (s) { s.classList.add("is-on"); }); }
  else {
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    setScene(0);
    gsap.to(track, {
      x: function () { return -dist(); }, ease: "none",
      scrollTrigger: { trigger: path, pin: ".path-pin", start: "top top", end: function () { return "+=" + (dist() + innerHeight * .6); }, scrub: .8, invalidateOnRefresh: true, onUpdate: function (st) { setScene(st.progress); } }
    });
  }
  addEventListener("load", function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
