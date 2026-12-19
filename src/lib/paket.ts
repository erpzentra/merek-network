// Sumber tunggal harga dan isi paket pendaftaran merek untuk seluruh situs merek-network.
//
// Isi dan harga mengikuti materi "Pendaftaran Merek UMKM" dan "Pendaftaran Merek UMUM" (Desember 2026) dan sama
// dengan src/config/pricing.ts di repo hakio-indonesia-spark. Jangan menulis nominal harga langsung di komponen
// atau halaman: dulu setiap halaman membawa angka sendiri (Rp 1.299.000 / Rp 2.490.000) dan tidak pernah
// seragam dengan hakio.id. Impor konstanta dari sini.

/** Jenis pemohon: UMK (usaha mikro dan kecil) atau Umum (Perusahaan / Non-UMK). */
export type Audiens = "umk" | "umum";

export interface ButirPaket {
  label: string;
  /** Pembeda utama paket; ditebalkan dan diberi warna aksen. */
  sorot?: boolean;
}

export interface KelompokPaket {
  judul: string;
  butir: ButirPaket[];
}

export interface Paket {
  id: "basic" | "pro" | "business";
  audiens: Audiens;
  nama: string;
  pita?: string;
  deskripsi: string;
  harga: number;
  hargaCoret: number;
  proses: string;
  kelompok: KelompokPaket[];
  tidakTermasuk: string[];
  unggulan: boolean;
  cta: string;
}

/** Harga per kelas NICE. */
export const HARGA = {
  umk: { basic: 1499000, pro: 2499000, business: 2999000 },
  umum: { basic: 3499000, pro: 4299000, business: 4999000 },
} as const;

/** Harga coret (sebelum diskon) yang tampil di kartu. */
export const HARGA_CORET = {
  umk: { basic: 1875000, pro: 2999000, business: 3499000 },
  umum: { basic: 4175000, pro: 5299000, business: 5999000 },
} as const;

/** Harga MULAI per jenis pemohon (Paket Basic). Dipakai semua teks "mulai dari". */
export const HARGA_MULAI_UMK = HARGA.umk.basic;
export const HARGA_MULAI_UMUM = HARGA.umum.basic;

/** Harga coret Paket Basic UMK, untuk tampilan harga coret di hero. */
export const HARGA_CORET_UMK = HARGA_CORET.umk.basic;

/** 1499000 -> "1.499.000". */
export const angka = (nilai: number) => nilai.toLocaleString("id-ID");

/** 1499000 -> "Rp 1.499.000". */
export const rp = (nilai: number) => `Rp ${angka(nilai)}`;

/** 1499000 -> "Rp 1,5jt" (pembulatan satu desimal, dipakai di strip dan statistik ringkas). */
export const rpJuta = (nilai: number) => `Rp ${(nilai / 1_000_000).toFixed(1).replace(".", ",")}jt`;

/** 1499000 -> "Rp 1.499rb". */
export const rpRibu = (nilai: number) => `Rp ${angka(Math.round(nilai / 1000))}rb`;

/** Persen hemat dibulatkan. */
export const persenHemat = (jual: number, coret: number) => Math.round((1 - jual / coret) * 100);

/** Label tab toggle. */
export const LABEL_AUDIENS: Record<Audiens, string> = {
  umk: "Usaha Mikro & Kecil (UMK)",
  umum: "Perusahaan / Umum",
};

/** Keterangan di bawah toggle. */
export const KETERANGAN_AUDIENS: Record<Audiens, string> = {
  umk: "",
  umum: "Khusus pemohon umum / Non-UMK (PT, CV & badan usaha)",
};

const INTI_UMK: ButirPaket[] = [
  { label: "Konsultasi HAKI Merek" },
  { label: "Pengecekan awal nama & logo" },
  { label: "Rekomendasi kelas NICE" },
  { label: "Bantuan persiapan dokumen" },
  { label: "Pengajuan pendaftaran ke DJKI" },
  { label: "Monitoring status pengajuan" },
  { label: "Support WhatsApp" },
  { label: "Sertifikat setelah diterbitkan DJKI" },
  { label: "1 Kelas Merek" },
];

const INTI_UMUM: ButirPaket[] = [
  { label: "Konsultasi HAKI Merek" },
  { label: "Pengecekan awal nama & logo" },
  { label: "Rekomendasi kelas NICE" },
  { label: "Bantuan persiapan dokumen badan usaha" },
  { label: "Pengajuan pendaftaran ke DJKI" },
  { label: "Sudah termasuk PNBP DJKI" },
  { label: "Monitoring status pengajuan" },
  { label: "Support WhatsApp" },
  { label: "Sertifikat setelah diterbitkan DJKI" },
  { label: "1 Kelas Merek" },
];

const ANALISA_MENDALAM: ButirPaket[] = [
  { label: "AI Trademark Analysis", sorot: true },
  { label: "Pencarian Database Merek", sorot: true },
  { label: "Analisa kemiripan nama merek" },
  { label: "Analisa kemiripan logo" },
  { label: "Analisa potensi konflik / kemiripan" },
  { label: "Rekomendasi kelas NICE lebih mendalam" },
  { label: "Rekomendasi jenis barang / jasa" },
  { label: "Laporan Hasil Analisa Merek", sorot: true },
  { label: "Konsultasi hasil analisa" },
];

const ISI_PRO: ButirPaket[] = [
  { label: "Semua benefit Basic" },
  ...ANALISA_MENDALAM,
  { label: "Pemeriksaan dokumen sebelum pengajuan" },
  { label: "Bantuan Tanggapan atas Usulan Penolakan", sorot: true },
  { label: "Priority WhatsApp Support" },
  { label: "Sertifikat setelah diterbitkan DJKI" },
  { label: "1 Kelas Merek" },
];

const KELOMPOK_ANALISA_BUSINESS: KelompokPaket = {
  judul: "Analisa & Pendaftaran",
  butir: [
    { label: "Konsultasi HAKI Merek" },
    { label: "Pengecekan awal nama & logo" },
    ...ANALISA_MENDALAM,
    { label: "Bantuan persiapan dokumen" },
    { label: "Pemeriksaan dokumen sebelum pengajuan" },
    { label: "Pengajuan pendaftaran ke DJKI" },
    { label: "Monitoring status pengajuan" },
    { label: "Bantuan Tanggapan atas Usulan Penolakan", sorot: true },
    { label: "Sertifikat setelah diterbitkan DJKI" },
    { label: "1 Kelas Merek" },
  ],
};

const PROSES = "1 Hari Kerja*";

export const PAKET_UMK: Paket[] = [
  {
    id: "basic",
    audiens: "umk",
    nama: "Paket Basic",
    deskripsi: "Pendaftaran merek yang diurus sampai sertifikat terbit.",
    harga: HARGA.umk.basic,
    hargaCoret: HARGA_CORET.umk.basic,
    proses: PROSES,
    kelompok: [{ judul: "Yang Diperoleh", butir: INTI_UMK }],
    tidakTermasuk: [
      "AI Trademark Analysis",
      "Pencarian Database Merek Mendalam",
      "Analisa Kemiripan Mendalam",
      "Laporan Hasil Analisa Merek",
      "Priority WhatsApp Support",
      "Bantuan Tanggapan atas Usulan Penolakan",
      "Pembuatan NIB",
    ],
    unggulan: false,
    cta: "Pilih Paket Basic",
  },
  {
    id: "pro",
    audiens: "umk",
    nama: "Paket Pro",
    pita: "Recommended",
    deskripsi: "Dicek dulu peluang lolosnya sebelum merek diajukan.",
    harga: HARGA.umk.pro,
    hargaCoret: HARGA_CORET.umk.pro,
    proses: PROSES,
    kelompok: [{ judul: "Yang Diperoleh", butir: ISI_PRO }],
    tidakTermasuk: ["Pembuatan NIB", "Pemeriksaan Dokumen NIB", "Pendampingan Administratif NIB"],
    unggulan: true,
    cta: "Pilih Paket Pro",
  },
  {
    id: "business",
    audiens: "umk",
    nama: "Paket Business",
    pita: "Most Complete",
    deskripsi: "Merek dan NIB diurus sekaligus dalam satu paket.",
    harga: HARGA.umk.business,
    hargaCoret: HARGA_CORET.umk.business,
    proses: PROSES,
    kelompok: [
      KELOMPOK_ANALISA_BUSINESS,
      {
        judul: "NIB & Support",
        butir: [
          { label: "Pembuatan NIB", sorot: true },
          { label: "Pemeriksaan Kelengkapan Dokumen NIB" },
          { label: "Priority WhatsApp Support" },
          { label: "Pendampingan Administratif NIB", sorot: true },
        ],
      },
    ],
    tidakTermasuk: [],
    unggulan: false,
    cta: "Pilih Paket Business",
  },
];

export const PAKET_UMUM: Paket[] = [
  {
    id: "basic",
    audiens: "umum",
    nama: "Paket Basic",
    deskripsi: "Pendaftaran merek badan usaha sampai sertifikat terbit.",
    harga: HARGA.umum.basic,
    hargaCoret: HARGA_CORET.umum.basic,
    proses: PROSES,
    kelompok: [{ judul: "Yang Diperoleh", butir: INTI_UMUM }],
    tidakTermasuk: [
      "AI Trademark Analysis",
      "Pencarian Database Merek Mendalam",
      "Analisa Kemiripan Mendalam",
      "Laporan Hasil Analisa Merek",
      "Priority WhatsApp Support",
      "Bantuan Tanggapan atas Usulan Penolakan",
      "Monitoring Merek Kompetitor",
    ],
    unggulan: false,
    cta: "Pilih Paket Basic",
  },
  {
    id: "pro",
    audiens: "umum",
    nama: "Paket Pro",
    pita: "Recommended",
    deskripsi: "Dicek dulu peluang lolosnya sebelum merek diajukan.",
    harga: HARGA.umum.pro,
    hargaCoret: HARGA_CORET.umum.pro,
    proses: PROSES,
    kelompok: [{ judul: "Yang Diperoleh", butir: ISI_PRO }],
    tidakTermasuk: ["Monitoring Merek Kompetitor", "Notifikasi Pengajuan Merek Mirip", "Laporan Monitoring Berkala"],
    unggulan: true,
    cta: "Pilih Paket Pro",
  },
  {
    id: "business",
    audiens: "umum",
    nama: "Paket Business",
    pita: "Most Complete",
    deskripsi: "Merek dan monitoring merek 12 bulan dalam satu paket.",
    harga: HARGA.umum.business,
    hargaCoret: HARGA_CORET.umum.business,
    proses: PROSES,
    kelompok: [
      KELOMPOK_ANALISA_BUSINESS,
      {
        judul: "Monitoring & Support",
        butir: [
          { label: "Monitoring Merek 12 Bulan", sorot: true },
          { label: "Pantau pengajuan merek kompetitor" },
          { label: "Notifikasi pengajuan merek mirip di kelas yang sama" },
          { label: "Laporan monitoring berkala", sorot: true },
          { label: "Priority WhatsApp Support" },
        ],
      },
    ],
    tidakTermasuk: [],
    unggulan: false,
    cta: "Pilih Paket Business",
  },
];

export const SET_PAKET: Record<Audiens, Paket[]> = { umk: PAKET_UMK, umum: PAKET_UMUM };

/**
 * Catatan kaki wajib untuk "1 Hari Kerja": yang satu hari hanyalah persiapan dan pengajuan dari sisi kami, bukan
 * keputusan DJKI atau penerbitan sertifikat.
 */
export const CATATAN_PROSES: Record<Audiens, string> = {
  umk:
    "*1 Hari Kerja mengacu pada proses persiapan dan pengajuan setelah data serta dokumen yang dibutuhkan dinyatakan lengkap. Proses pemeriksaan, penerbitan NIB, pemeriksaan DJKI, hingga penerbitan dokumen atau sertifikat mengikuti ketentuan serta waktu pemrosesan instansi terkait.",
  umum:
    "*1 Hari Kerja mengacu pada proses persiapan dan pengajuan setelah data serta dokumen yang dibutuhkan dinyatakan lengkap. Proses pemeriksaan DJKI hingga penerbitan sertifikat mengikuti ketentuan serta waktu pemrosesan instansi terkait.",
};
