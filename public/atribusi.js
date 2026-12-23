/*
 * Atribusi sumber lead (disalin dari hakio-indonesia-spark src/lib/attribution.ts, dibuat JS biasa karena landing
 * layanan berupa HTML statis). UTM, gclid, fbclid, dan host referrer ditangkap sekali saat halaman dimuat, disimpan
 * 90 hari (localStorage + cookie), lalu baris "Ref: <kode>" ditambahkan ke teks pesan di setiap tautan/jendela
 * WhatsApp saat DIKLIK. Klik WhatsApp tidak membawa UTM, jadi kodenya harus ada di teks pesan.
 * Privasi: hanya parameter kampanye dan host referrer; tanpa IP, tanpa data pribadi.
 * Best-effort: semua jalur dibungkus try/catch dan tidak pernah memblokir klik ke WhatsApp.
 * Diuji: node --test scripts/attribution.test.mjs
 */
(function (root) {
  var FIELD_MAX = 100;
  var PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  var STORAGE_KEY = "hk_attr";
  var MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
  var TTL_MS = MAX_AGE_SECONDS * 1000;

  function clip(v) {
    return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, FIELD_MAX);
  }

  function externalReferrerHost(referrer, currentHost) {
    if (!referrer) return "";
    try {
      var host = new URL(referrer).hostname.toLowerCase();
      var own = String(currentHost).toLowerCase();
      if (!host || host === own) return "";
      var rootOf = function (h) { return h.split(".").slice(-2).join("."); };
      return rootOf(host) === rootOf(own) ? "" : host.slice(0, FIELD_MAX);
    } catch (e) {
      return "";
    }
  }

  function parseTouch(search, referrer, currentHost, now) {
    var q = new URLSearchParams(search);
    var t = { referrer: externalReferrerHost(referrer, currentHost), ts: now };
    PARAMS.forEach(function (k) { t[k] = clip(q.get(k)); });
    return t;
  }

  function hasCampaign(t) {
    return !!t && PARAMS.some(function (k) { return t[k]; });
  }

  function sig(t) {
    return PARAMS.map(function (k) { return t[k]; }).join("|");
  }

  // First-touch tidak pernah ditimpa; kampanye berbeda disimpan sebagai last-touch terpisah.
  function mergeTouch(state, incoming) {
    if (!state.first) return { first: incoming, last: state.last };
    if (!hasCampaign(incoming)) return state;
    if (sig(incoming) === sig(state.first)) return state;
    if (state.last && sig(incoming) === sig(state.last)) return state;
    return { first: state.first, last: incoming };
  }

  function slug(v, max) {
    return v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/, "");
  }

  function refCode(t) {
    if (!t || !hasCampaign(t)) return "organik";
    var src = t.utm_source.toLowerCase();
    var prefix = "";
    if (t.gclid || /^(google|googleads|adwords|gads)$/.test(src)) prefix = "gads";
    else if (t.fbclid || /^(meta|facebook|fb|instagram|ig)$/.test(src)) prefix = "meta";
    else prefix = slug(t.utm_source, 12);
    var camp = slug(t.utm_campaign, 24);
    if (!camp) return prefix || "kampanye";
    if (!prefix) return camp;
    return camp === prefix || camp.indexOf(prefix + "-") === 0 ? camp : prefix + "-" + camp;
  }

  function stateRefCode(state) {
    if (hasCampaign(state.first)) return refCode(state.first);
    if (hasCampaign(state.last)) return refCode(state.last);
    return "organik";
  }

  function appendRef(message, state) {
    if (/(^|\n)Ref: \S+\s*$/.test(message)) return message;
    var main = stateRefCode(state);
    var lastCode = hasCampaign(state.last) ? refCode(state.last) : "";
    var extra = lastCode && lastCode !== main ? "\nRef terakhir: " + lastCode : "";
    return message + "\n\nRef: " + main + extra;
  }

  function isTouch(v) {
    return !!v && typeof v === "object" && typeof v.ts === "number" && PARAMS.every(function (k) { return typeof v[k] === "string"; });
  }

  function parseState(raw, now) {
    var empty = { first: null, last: null };
    if (!raw) return empty;
    try {
      var v = JSON.parse(raw);
      var ok = function (t) { return isTouch(t) && now - t.ts < TTL_MS ? t : null; };
      return { first: ok(v.first), last: ok(v.last) };
    } catch (e) {
      return empty;
    }
  }

  function decode(v) {
    try { return decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { return v; }
  }

  /** Ubah satu URL WhatsApp (wa.me atau api.whatsapp.com/send) agar teksnya berakhir "Ref: <kode>". Selain itu dikembalikan apa adanya. */
  function withRefUrl(url, state) {
    var u;
    try { u = new URL(url, "https://x.invalid"); } catch (e) { return url; }
    if (u.hostname !== "wa.me" && u.hostname !== "api.whatsapp.com") return url;
    var pairs = u.search ? u.search.slice(1).split("&") : [];
    var found = false;
    pairs = pairs.map(function (pair) {
      if (pair.indexOf("text=") !== 0) return pair;
      found = true;
      var text = decode(pair.slice(5));
      return "text=" + encodeURIComponent(appendRef(text, state));
    });
    if (!found) pairs.push("text=" + encodeURIComponent("Ref: " + stateRefCode(state)));
    u.search = "?" + pairs.filter(Boolean).join("&");
    return u.toString();
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY, parseTouch: parseTouch, hasCampaign: hasCampaign, mergeTouch: mergeTouch, refCode: refCode,
    stateRefCode: stateRefCode, appendRef: appendRef, parseState: parseState, externalReferrerHost: externalReferrerHost,
    withRefUrl: withRefUrl,
  };

  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (root.__hkAttr) return; // sudah dimuat

  var memory = { first: null, last: null };

  function readCookie() {
    var parts = document.cookie.split(";");
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], j = p.indexOf("=");
      if (j < 0 || p.slice(0, j).trim() !== STORAGE_KEY) continue;
      try { return decodeURIComponent(p.slice(j + 1).trim()); } catch (e) { return null; }
    }
    return null;
  }

  function load(now) {
    var raw = null;
    try { raw = window.localStorage.getItem(STORAGE_KEY); } catch (e) { /* localStorage diblokir */ }
    var s = parseState(raw, now);
    if (!s.first && !s.last) {
      try { s = parseState(readCookie(), now); } catch (e) { /* cookie diblokir */ }
    }
    return s.first || s.last ? s : memory;
  }

  function save(state) {
    memory = state;
    var json = JSON.stringify(state);
    try { window.localStorage.setItem(STORAGE_KEY, json); } catch (e) { /* abaikan */ }
    try {
      var secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = STORAGE_KEY + "=" + encodeURIComponent(json) + "; Path=/; Max-Age=" + MAX_AGE_SECONDS + "; SameSite=Lax" + secure;
    } catch (e) { /* abaikan */ }
  }

  function capture() {
    try {
      var now = Date.now();
      var incoming = parseTouch(window.location.search, document.referrer, window.location.hostname, now);
      var before = load(now);
      var after = mergeTouch(before, incoming);
      if (after !== before || (!before.first && !before.last)) save(after);
      else memory = before;
    } catch (e) { /* atribusi best-effort */ }
  }

  function current() {
    try { return load(Date.now()); } catch (e) { return memory; }
  }

  capture();
  root.__hkAttr = { state: current };

  // Klik pada tautan WhatsApp: tambahkan Ref ke href tepat sebelum navigasi (fase capture, sebelum handler lain).
  function onClick(ev) {
    try {
      var el = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!el) return;
      var href = el.getAttribute("href") || "";
      if (href.indexOf("wa.me") < 0 && href.indexOf("api.whatsapp.com") < 0) return;
      var next = withRefUrl(el.href, current());
      if (next !== el.href) el.setAttribute("href", next);
    } catch (e) { /* jangan pernah memblokir klik */ }
  }
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
  document.addEventListener("contextmenu", onClick, true);

  // window.open('https://wa.me/...') dipakai skrip form dan komponen React.
  try {
    var asli = window.open;
    window.open = function (url) {
      var args = arguments;
      try {
        if (typeof url === "string") {
          args = Array.prototype.slice.call(arguments);
          args[0] = withRefUrl(url, current());
        }
      } catch (e) { /* teruskan apa adanya */ }
      return asli.apply(this, args);
    };
  } catch (e) { /* abaikan */ }
})(typeof window !== "undefined" ? window : globalThis);
