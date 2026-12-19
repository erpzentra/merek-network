"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import {
  CATATAN_PROSES,
  KETERANGAN_AUDIENS,
  LABEL_AUDIENS,
  SET_PAKET,
  persenHemat,
  rp,
  type Audiens,
  type Paket,
} from "@/lib/paket";

interface PaketHargaProps {
  /** Nomor WhatsApp brand (format 628...), tujuan tombol "Pilih Paket". */
  whatsapp: string;
  /** Nama brand untuk pesan WhatsApp. */
  namaBrand: string;
  /** Warna aksen brand. */
  aksen: string;
  aksenTerang: string;
  /** "gelap" untuk halaman bertema hitam (/harga), "terang" untuk SubPageLayout (/biaya). */
  tema?: "gelap" | "terang";
  /** Tab yang aktif saat dibuka. Bawaan: UMK. */
  audiensAwal?: Audiens;
}

const URUTAN: Audiens[] = ["umk", "umum"];

function linkWhatsApp(nomor: string, namaBrand: string, paket: Paket) {
  const jenis = paket.audiens === "umk" ? "UMK" : "Umum";
  const pesan = `Halo, saya ingin mengambil ${paket.nama} ${jenis} (${rp(paket.harga)}) untuk pendaftaran merek via ${namaBrand}. Mohon informasinya.`;
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

export default function PaketHarga({
  whatsapp,
  namaBrand,
  aksen,
  aksenTerang,
  tema = "gelap",
  audiensAwal = "umk",
}: PaketHargaProps) {
  const [audiens, setAudiens] = useState<Audiens>(audiensAwal);
  const prefix = useId();
  const tabRef = useRef<Partial<Record<Audiens, HTMLButtonElement | null>>>({});

  const pindah = (event: KeyboardEvent, indeks: number) => {
    const akhir = URUTAN.length - 1;
    let berikut = indeks;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") berikut = indeks === akhir ? 0 : indeks + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") berikut = indeks === 0 ? akhir : indeks - 1;
    else if (event.key === "Home") berikut = 0;
    else if (event.key === "End") berikut = akhir;
    else return;
    event.preventDefault();
    const tujuan = URUTAN[berikut];
    setAudiens(tujuan);
    tabRef.current[tujuan]?.focus();
  };

  const daftar = SET_PAKET[audiens];
  const gelap = tema === "gelap";

  return (
    <div
      className={`ph-akar ${gelap ? "ph-gelap" : "ph-terang"}`}
      style={{ ["--ph-aksen" as string]: aksen, ["--ph-aksen-terang" as string]: aksenTerang }}
    >
      <style>{`
        .ph-gelap{--ph-kartu:#111;--ph-garis:rgba(255,255,255,.09);--ph-teks:#ececec;--ph-redup:#8a8a8a;--ph-butir:#d6d6d6;--ph-latar-tab:#171717;--ph-tab-diam:#a8a8a8;--ph-tanda:var(--ph-aksen-terang)}
        .ph-terang{--ph-kartu:#fff;--ph-garis:#e2e7f0;--ph-teks:#0f2455;--ph-redup:#5b6b8c;--ph-butir:#2c3a5e;--ph-latar-tab:#eef2fb;--ph-tab-diam:#5b6b8c;--ph-tanda:var(--ph-aksen)}
        .ph-akar{color:var(--ph-teks);width:100%}
        .ph-tabs{display:flex;gap:4px;max-width:440px;margin:0 auto 10px;padding:4px;border-radius:999px;background:var(--ph-latar-tab);border:1px solid var(--ph-garis)}
        .ph-tab{flex:1;border:0;border-radius:999px;padding:10px 12px;font-family:inherit;font-weight:600;font-size:.85rem;line-height:1.2;cursor:pointer;background:transparent;color:var(--ph-tab-diam);transition:background .15s,color .15s}
        .ph-tab:hover{color:var(--ph-teks)}
        .ph-tab[aria-selected="true"]{background:var(--ph-aksen);color:#fff;box-shadow:0 4px 14px color-mix(in srgb,var(--ph-aksen) 40%,transparent)}
        .ph-tab:focus-visible,.ph-cta:focus-visible{outline:2px solid var(--ph-aksen-terang);outline-offset:2px}
        .ph-ket{min-height:1.2rem;text-align:center;font-size:.75rem;color:var(--ph-redup);margin-bottom:22px}
        .ph-grid{display:grid;gap:18px;grid-template-columns:1fr}
        @media(min-width:900px){.ph-grid{grid-template-columns:repeat(3,1fr);align-items:start}}
        .ph-kartu{position:relative;display:flex;flex-direction:column;background:var(--ph-kartu);border:2px solid var(--ph-garis);border-radius:20px;padding:26px 22px 22px}
        .ph-kartu.ph-unggulan{border-color:var(--ph-aksen)}
        .ph-pita{position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:4px 14px;border-radius:999px;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:var(--ph-aksen);color:#fff}
        .ph-nama{text-align:center;font-size:1.15rem;font-weight:800}
        .ph-desk{text-align:center;font-size:.82rem;color:var(--ph-redup);margin:4px 0 14px;min-height:2.4em;line-height:1.45}
        .ph-coret{text-align:center;font-size:.82rem;color:var(--ph-redup)}
        .ph-coret s{margin-right:8px}
        .ph-hemat{display:inline-block;padding:1px 8px;border-radius:999px;font-size:.7rem;font-weight:700;background:rgba(220,38,38,.14);color:#f87171}
        .ph-terang .ph-hemat{background:#fee2e2;color:#dc2626}
        .ph-harga{text-align:center;font-size:2rem;font-weight:800;letter-spacing:-.02em;margin:2px 0 4px;font-variant-numeric:tabular-nums}
        .ph-proses{text-align:center;font-size:.8rem;color:var(--ph-redup);margin-bottom:14px}
        .ph-proses b{color:var(--ph-teks)}
        .ph-kel{font-size:.82rem;font-weight:700;margin:14px 0 8px;padding-bottom:6px;border-bottom:1px solid var(--ph-garis)}
        .ph-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
        .ph-list li{display:flex;gap:9px;font-size:.84rem;line-height:1.4;color:var(--ph-butir)}
        .ph-list li.ph-sorot{font-weight:700;color:var(--ph-teks)}
        .ph-tanda{flex:none;font-weight:800;color:var(--ph-tanda)}
        .ph-tanpa li{color:var(--ph-redup)}
        .ph-tanpa .ph-tanda{color:var(--ph-redup);font-weight:600}
        .ph-cta{display:block;text-align:center;margin-top:18px;padding:13px 16px;border-radius:999px;font-weight:800;font-size:.9rem;text-decoration:none;border:1px solid var(--ph-garis);color:var(--ph-teks);transition:filter .15s,background .15s}
        .ph-cta:hover{filter:brightness(1.12)}
        .ph-unggulan .ph-cta{background:var(--ph-aksen);border-color:var(--ph-aksen);color:#fff}
        .ph-catatan{max-width:760px;margin:22px auto 0;text-align:center;font-size:.72rem;line-height:1.6;color:var(--ph-redup)}
        @media(prefers-reduced-motion:reduce){.ph-tab,.ph-cta{transition:none}}
      `}</style>

      <div role="tablist" aria-label="Jenis pemohon" className="ph-tabs">
        {URUTAN.map((id, indeks) => (
          <button
            key={id}
            ref={(node) => {
              tabRef.current[id] = node;
            }}
            type="button"
            role="tab"
            id={`${prefix}-tab-${id}`}
            aria-selected={audiens === id}
            aria-controls={`${prefix}-panel`}
            tabIndex={audiens === id ? 0 : -1}
            className="ph-tab"
            onClick={() => setAudiens(id)}
            onKeyDown={(event) => pindah(event, indeks)}
          >
            {LABEL_AUDIENS[id]}
          </button>
        ))}
      </div>
      <p className="ph-ket" aria-live="polite">
        {KETERANGAN_AUDIENS[audiens]}
      </p>

      <div role="tabpanel" id={`${prefix}-panel`} aria-labelledby={`${prefix}-tab-${audiens}`} className="ph-grid">
        {daftar.map((paket) => (
          <article key={`${paket.audiens}-${paket.id}`} className={`ph-kartu${paket.unggulan ? " ph-unggulan" : ""}`}>
            {paket.pita && <span className="ph-pita">{paket.pita}</span>}
            <h3 className="ph-nama">{paket.nama}</h3>
            <p className="ph-desk">{paket.deskripsi}</p>
            <div className="ph-coret">
              <s>{rp(paket.hargaCoret)}</s>
              <span className="ph-hemat">Hemat {persenHemat(paket.harga, paket.hargaCoret)}%</span>
            </div>
            <div className="ph-harga">{rp(paket.harga)}</div>
            <div className="ph-proses">
              Proses pengajuan <b>{paket.proses}</b>
            </div>

            {paket.kelompok.map((kelompok) => (
              <div key={kelompok.judul}>
                <div className="ph-kel">{kelompok.judul}</div>
                <ul className="ph-list">
                  {kelompok.butir.map((butir) => (
                    <li key={butir.label} className={butir.sorot ? "ph-sorot" : undefined}>
                      <span className="ph-tanda" aria-hidden="true">
                        ✓
                      </span>
                      <span>{butir.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {paket.tidakTermasuk.length > 0 && (
              <div>
                <div className="ph-kel">Tidak Termasuk</div>
                <ul className="ph-list ph-tanpa">
                  {paket.tidakTermasuk.map((butir) => (
                    <li key={butir}>
                      <span className="ph-tanda" aria-hidden="true">
                        ✕
                      </span>
                      <span>{butir}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <a
              className="ph-cta"
              href={linkWhatsApp(whatsapp, namaBrand, paket)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {paket.cta}
            </a>
          </article>
        ))}
      </div>

      <p className="ph-catatan">{CATATAN_PROSES[audiens]}</p>
    </div>
  );
}
