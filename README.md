# Dashboard PPDB

Semua orang yang punya alamat situs dapat melihat angka agregat. Hanya admin (pemegang kata sandi) yang dapat menyinkronkan data dari Google Sheets.

## 1. Akses ke spreadsheet (pilih satu)

### Opsi A: Google Apps Script (disarankan, tanpa Google Cloud dan tanpa key)
1. Buka spreadsheet, **Ekstensi > Apps Script**, hapus isinya, tempel isi `apps-script/Code.gs`, lalu simpan.
2. **Setelan Proyek (ikon roda gigi) > Properti Skrip > Tambah**: nama `TOKEN`, nilai berupa teks acak panjang (minimal 32 karakter).
3. **Deploy > Deployment baru > Jenis: Aplikasi web**. Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Salin URL yang berakhiran `/exec`.
4. Di Netlify isi `APPS_SCRIPT_URL` (URL tadi) dan `APPS_SCRIPT_TOKEN` (nilai TOKEN yang sama).
5. Jika opsi "Siapa saja" tidak muncul, administrator Workspace membatasinya. Minta admin mengizinkan atau gunakan Opsi B.
6. Mengubah kode skrip kelak memerlukan **Deployment baru** agar berlaku.

### Opsi B: Service account (hanya jika kebijakan organisasi mengizinkan key)
1. Aktifkan Google Sheets API, buat service account dan key JSON. Jangan unggah file ini ke GitHub.
2. Bagikan spreadsheet ke email service account sebagai Viewer.
3. Isi `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `SHEET_ID`, `SHEET_RANGE`.

## 2. GitHub
Ekstrak ZIP, buat repository **private**, lalu di folder proyek:

    git init && git add . && git commit -m "Dashboard PPDB"
    git branch -M main
    git remote add origin https://github.com/AKUN/dashboard-ppdb.git
    git push -u origin main

## 3. Netlify
1. **Add new project → Import an existing project → GitHub**, pilih repository. Pengaturan build terbaca dari `netlify.toml`.
2. Tambahkan Environment variables:

| Nama | Isi |
|---|---|
| ADMIN_PASSWORD | kata sandi panjang (minimal 16 karakter) |
| APPS_SCRIPT_URL, APPS_SCRIPT_TOKEN | untuk Opsi A |
| GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, SHEET_ID, SHEET_RANGE | untuk Opsi B (`SHEET_ID` Anda: 1XylB0f5dSk5FcUZO_JCmOuASFrc-kfLL-HmAw-kC8j4) |

3. Deploy (ulangi deploy bila variabel ditambahkan belakangan).
4. Buka situs, klik **Sinkronisasi (khusus admin)**, masukkan kata sandi.

## Catatan
- Perubahan di spreadsheet baru tampil setelah admin menyinkronkan.
- Tahun ajaran diasumsikan: pendaftaran Agustus dan sesudahnya masuk tahun ajaran berikutnya (`netlify/lib/aggregate.mjs`).
- Pengelompokan wilayah memakai kata kunci alamat di file yang sama.
