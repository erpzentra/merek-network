// Jalankan: node --test scripts/attribution.test.mjs  (test runner bawaan Node). Modul diuji: public/atribusi.js
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { parseTouch, hasCampaign, mergeTouch, refCode, stateRefCode, appendRef, parseState, externalReferrerHost, withRefUrl } = createRequire(import.meta.url)("../public/atribusi.js");

const H = "hkimerek.com";
const T0 = 1_700_000_000_000;
const touch = (qs, ref = "", now = T0) => parseTouch(qs, ref, H, now);
const empty = { first: null, last: null };

describe("parseTouch", () => {
  test("membaca semua parameter kampanye", () => {
    const t = touch("?utm_source=google&utm_medium=cpc&utm_campaign=Merek&utm_content=a1&utm_term=daftar+merek&gclid=XYZ&fbclid=F1");
    assert.equal(t.utm_source, "google");
    assert.equal(t.utm_term, "daftar merek");
    assert.equal(t.gclid, "XYZ");
    assert.equal(t.fbclid, "F1");
    assert.ok(hasCampaign(t));
  });
  test("tanpa parameter = bukan kampanye; referrer internal dibuang, eksternal hanya host", () => {
    assert.equal(hasCampaign(touch("")), false);
    assert.equal(touch("", "https://hkimerek.com/blog").referrer, "");
    assert.equal(touch("", "https://www.hkimerek.com/blog").referrer, "");
    assert.equal(touch("", "https://www.google.com/search?q=rahasia").referrer, "www.google.com");
    assert.equal(externalReferrerHost("bukan url", H), "");
  });
  test("nilai dipotong dan karakter kontrol dibuang", () => {
    const t = touch("?utm_campaign=" + "a".repeat(500) + "%0A%00x");
    assert.ok(t.utm_campaign.length <= 100);
    assert.ok(!/[\u0000-\u001f]/.test(t.utm_campaign));
  });
});

describe("refCode", () => {
  test("campaign terbaca", () => assert.equal(refCode(touch("?utm_source=google&utm_campaign=merek")), "gads-merek"));
  test("tidak menggandakan prefix", () => assert.equal(refCode(touch("?utm_source=google&utm_campaign=gads-merek")), "gads-merek"));
  test("campaign id numerik dari {campaignid}", () => assert.equal(refCode(touch("?utm_source=google&utm_medium=cpc&utm_campaign=23456789012")), "gads-23456789012"));
  test("hanya gclid = gads", () => assert.equal(refCode(touch("?gclid=abc")), "gads"));
  test("fbclid = meta; utm_source facebook + campaign", () => {
    assert.equal(refCode(touch("?fbclid=abc")), "meta");
    assert.equal(refCode(touch("?utm_source=facebook&utm_campaign=Promo%20Akhir%20Tahun")), "meta-promo-akhir-tahun");
  });
  test("sumber lain", () => {
    assert.equal(refCode(touch("?utm_source=newsletter&utm_campaign=des")), "newsletter-des");
    assert.equal(refCode(touch("?utm_source=tiktok")), "tiktok");
  });
  test("organik bila tidak ada kampanye atau null", () => {
    assert.equal(refCode(touch("")), "organik");
    assert.equal(refCode(null), "organik");
  });
  test("kode aman: hanya a-z0-9-", () => assert.match(refCode(touch("?utm_source=google&utm_campaign=%3Cscript%3E%20x%26y")), /^[a-z0-9-]+$/));
});

describe("mergeTouch (first-touch tidak ditimpa)", () => {
  test("kunjungan pertama menjadi first, termasuk organik", () => {
    const s = mergeTouch(empty, touch("", "https://www.google.com/"));
    assert.ok(s.first);
    assert.equal(s.last, null);
  });
  test("kunjungan kedua tanpa parameter tidak mengubah apa pun", () => {
    const s1 = mergeTouch(empty, touch("?gclid=a", "", T0));
    const s2 = mergeTouch(s1, touch("", "https://www.google.com/", T0 + 1000));
    assert.equal(s2, s1);
  });
  test("UTM baru tidak menimpa first, jadi last terpisah", () => {
    const s1 = mergeTouch(empty, touch("?utm_source=google&utm_campaign=merek", "", T0));
    const s2 = mergeTouch(s1, touch("?utm_source=facebook&utm_campaign=promo", "", T0 + 5000));
    assert.equal(s2.first, s1.first);
    assert.equal(s2.last.utm_campaign, "promo");
  });
  test("first organik lalu iklan: first tetap organik, last = iklan", () => {
    const s1 = mergeTouch(empty, touch("", "", T0));
    const s2 = mergeTouch(s1, touch("?gclid=zzz", "", T0 + 5000));
    assert.equal(s2.first, s1.first);
    assert.equal(refCode(s2.first), "organik");
    assert.equal(s2.last.gclid, "zzz");
    assert.equal(stateRefCode(s2), "gads");
  });
  test("kampanye yang sama tidak membuat last baru", () => {
    const s1 = mergeTouch(empty, touch("?utm_source=google&utm_campaign=merek", "", T0));
    assert.equal(mergeTouch(s1, touch("?utm_source=google&utm_campaign=merek", "", T0 + 9999)), s1);
  });
});

describe("appendRef", () => {
  const first = touch("?utm_source=google&utm_campaign=merek");
  test("menambah baris Ref di akhir", () => {
    assert.equal(appendRef("Halo Admin", { first, last: null }), "Halo Admin\n\nRef: gads-merek");
  });
  test("organik bila belum ada data", () => assert.equal(appendRef("Halo", empty), "Halo\n\nRef: organik"));
  test("last-touch berbeda dicatat sebagai Ref terakhir", () => {
    const last = touch("?utm_source=facebook&utm_campaign=promo");
    assert.equal(appendRef("Halo", { first, last }), "Halo\n\nRef: gads-merek\nRef terakhir: meta-promo");
  });
  test("idempoten", () => {
    const once = appendRef("Halo", { first, last: null });
    assert.equal(appendRef(once, { first, last: null }), once);
  });
  test("first organik + last iklan: Ref memakai iklan", () => {
    const s = { first: touch(""), last: touch("?gclid=a") };
    assert.equal(appendRef("Halo", s), "Halo\n\nRef: gads");
  });
});

describe("parseState", () => {
  test("parseState menolak data rusak dan membuang touch > 90 hari", () => {
    assert.deepEqual(parseState("{bukan json", T0), empty);
    assert.deepEqual(parseState(null, T0), empty);
    const lama = touch("?gclid=a", "", T0 - 91 * 86400_000);
    const baru = touch("?gclid=b", "", T0 - 1000);
    const s = parseState(JSON.stringify({ first: lama, last: baru }), T0);
    assert.equal(s.first, null);
    assert.equal(s.last.gclid, "b");
  });
});

describe("withRefUrl (tautan WhatsApp)", () => {
  const st = { first: touch("?utm_source=google&utm_campaign=hkimerek"), last: null };
  test("menambah Ref di akhir teks, dengan percent-encoding (bukan +)", () => {
    const u = withRefUrl("https://wa.me/6285148416800?text=Halo%20Hakio%2C%20saya%20mau", st);
    assert.equal(decodeURIComponent(new URL(u).search.slice(6)), "Halo Hakio, saya mau\n\nRef: gads-hkimerek");
    assert.ok(!u.includes("+"));
  });
  test("tanpa parameter text: teks hanya Ref", () => {
    assert.equal(decodeURIComponent(new URL(withRefUrl("https://wa.me/6285148416800", st)).search.slice(6)), "Ref: gads-hkimerek");
  });
  test("api.whatsapp.com/send didukung; parameter lain dipertahankan", () => {
    const u = new URL(withRefUrl("https://api.whatsapp.com/send?phone=62&text=Hai", st));
    assert.equal(u.searchParams.get("phone"), "62");
    assert.match(u.searchParams.get("text"), /Ref: gads-hkimerek$/);
  });
  test("idempoten dan tidak menyentuh URL non-WhatsApp", () => {
    const once = withRefUrl("https://wa.me/62?text=Halo", st);
    assert.equal(withRefUrl(once, st), once);
    assert.equal(withRefUrl("https://example.com/?text=a", st), "https://example.com/?text=a");
    assert.equal(withRefUrl("bukan url ::", st).includes("Ref"), false);
  });
  test("tanpa data atribusi = organik", () => {
    assert.match(withRefUrl("https://wa.me/62?text=Halo", empty), /Ref%3A%20organik$/);
  });
});
