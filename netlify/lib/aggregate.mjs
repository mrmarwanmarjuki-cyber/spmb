const BULAN = {jan:1,feb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,aug:8,sep:9,okt:10,oct:10,nov:11,nop:11,des:12,dec:12};
const WILAYAH = [['Lain / belum jelas',/jakarta/i],['Serpong Utara',/serpong utara|paku ?jaya|pakualam|pondok jagung/i],['Pondok Aren',/pondok (kacang|aren)/i],['Ciledug',/ciledug/i],['Pinang',/pinang|kunciran/i]];

function tanggal(s = '') {
  const m = s.match(/(\d{1,2})[\s-]+([a-z]+|\d{1,2})[\s-]+(\d{4})/i);
  if (!m) return null;
  const bln = Number(m[2]) || BULAN[m[2].slice(0,3).toLowerCase()];
  return bln ? { d: +m[1], m: bln, y: +m[3] } : null;
}

// Hanya menghasilkan angka agregat: nama, telepon, dan alamat tidak pernah disimpan.
export function aggregate([header = [], ...rows]) {
  const idx = (awal) => {
    const i = header.findIndex((h) => h.trim().toLowerCase().startsWith(awal));
    if (i < 0) throw new Error(`Kolom "${awal}" tidak ditemukan`);
    return i;
  };
  const cWaktu = idx('cap waktu'), cLahir = idx('tempat'), cAlamat = idx('alamat lengkap'), cStatus = idx('status');
  const hasil = { total: 0, dikeluarkan: 0, baru: 0, pindahan: 0, bulan: {}, wilayah: {}, usia: {} };

  for (const r of rows) {
    const w = (r[cWaktu] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const status = (r[cStatus] || '').trim();
    const lahir = tanggal(r[cLahir]);
    // Baris uji coba: tanpa status, tanpa waktu, atau usia tidak wajar
    if (!w || !status || (lahir && +w[3] - lahir.y > 15)) { hasil.dikeluarkan++; continue; }
    hasil.total++;
    const bln = +w[2], thn = +w[3];
    const kunci = `${thn}-${String(bln).padStart(2,'0')}`;
    hasil.bulan[kunci] = (hasil.bulan[kunci] || 0) + 1;
    const alamat = r[cAlamat] || '';
    const wil = WILAYAH.find(([, re]) => re.test(alamat))?.[0] || 'Lain / belum jelas';
    hasil.wilayah[wil] = (hasil.wilayah[wil] || 0) + 1;
    if (/pindah/i.test(status)) { hasil.pindahan++; continue; }
    hasil.baru++;
    const ta = bln >= 8 ? thn + 1 : thn; // Asumsi: mulai Agustus = tahun ajaran berikutnya
    const u = (hasil.usia[`${ta}/${ta+1}`] ||= [0,0,0,0]);
    const usiaBulan = lahir ? (ta - lahir.y) * 12 + (7 - lahir.m) - (lahir.d > 1 ? 1 : 0) : -1;
    u[usiaBulan >= 120 || usiaBulan < 66 ? 3 : usiaBulan >= 84 ? 0 : usiaBulan >= 72 ? 1 : 2]++;
  }
  return hasil;
}
