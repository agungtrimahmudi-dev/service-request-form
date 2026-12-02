# Panduan Penggunaan — Form Layanan Pendataan kantor wilayah

Dokumen ini menjelaskan cara memakai aplikasi Form Layanan Pendataan dan cara membaca data
yang masuk. Ditujukan untuk petugas kantor wilayah. Tidak ada perangkat lunak yang perlu
dipasang; seluruh aplikasi berjalan di Google.

Yang diserahkan adalah aplikasi yang sudah aktif beserta basis datanya. Sisi teknis —
kode, perbaikan, dan pengembangan lanjutan — tetap menjadi tanggung jawab pembuat, dan
tidak memerlukan tindakan apa pun dari pembaca dokumen ini.

---

## 1. Ringkasan

Aplikasi ini menerima data keluarga dari masyarakat secara daring. Pengisi cukup
membuka tautan atau memindai QR, mengisi tujuh isian, lalu menekan **Kirim data**.
Data langsung masuk ke Google Spreadsheet.

Pengisi **tidak perlu login akun Google**. Petugas cukup membagikan satu tautan yang sama
untuk semua orang.

**Tidak ada konfigurasi yang perlu disetel.** Aplikasi sudah aktif dan tautan form di
bawah sudah dapat dipakai saat ini juga. Satu-satunya hal yang perlu dilakukan agar data
dapat dibaca adalah menerima undangan akses Spreadsheet yang dikirim melalui email.

## 2. Tautan penting

| Bagian | Tautan | Siapa yang membuka |
|---|---|---|
| Form layanan (pendek) | `https://` | Masyarakat |
| Form layanan (penuh) | `https://script.google.com/a/~/macros/s/PLACEHOLDER_DEPLOYMENT_ID_REPLACE_AFTER_DEPLOY/exec` | Masyarakat |
| Spreadsheet data | `https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIj/edit` | Petugas Office |
| Poster QR siap bagi | Berkas `poster-qr.png` pada lampiran | Petugas Office |

Tautan form dan tautan spreadsheet berbeda peruntukan. Tautan spreadsheet berisi data
pribadi warga dan tidak boleh dibagikan ke publik.

## 3. Alur untuk masyarakat

1. Petugas membagikan `poster-qr.png` beserta caption WhatsApp.
2. Warga mengetuk tautan pada caption, atau memindai QR pada poster dari perangkat lain.
3. Warga mengisi: nama pelapor, nama kepala keluarga, kecamatan, kelurahan, RT, RW,
   alamat lengkap (opsional), nomor HP aktif, dan keperluan. Bila memilih
   **Lainnya**, warga menuliskan sendiri keterangannya.
4. Warga menekan **Kirim data** dan menerima pesan berhasil di layar.

Caption WhatsApp yang dianjurkan:

```text
Form Layanan Pendataan
kantor wilayah

Silakan buka formulir melalui tautan berikut:
https://script.google.com/a/~/macros/s/PLACEHOLDER_DEPLOYMENT_ID_REPLACE_AFTER_DEPLOY/exec

Atau pindai kode QR pada poster.
```

QR hanya membungkus tautan form. QR tidak memuat data pribadi maupun parameter pelacakan.

Poster memuat dua tautan menuju formulir yang sama. Yang tercetak dan yang ada pada caption
adalah tautan pendek ``, agar mudah dibaca dan diketik. Kode QR tetap
membungkus tautan panjangnya, sehingga pemindaian tetap berhasil seandainya layanan pemendek
tautan bermasalah.

Tautan memakai bentuk `/a/~/macros/…` agar tetap dapat dibuka pada telepon yang sedang login
lebih dari satu akun Google. Pada bentuk tautan biasa, telepon seperti itu berhenti dengan
pesan "Maaf, saat ini tidak dapat membuka file" sebelum formulir muncul.

## 4. Melihat dan mengelola data

Buka tautan spreadsheet, lalu pilih sheet **Pendataan**. Setiap pengiriman menambah satu
baris baru di bawah, dengan kolom berurutan:

`Waktu Input | Nama Pelapor | Nama Kepala Keluarga | Kecamatan | Kelurahan | RT | RW | Alamat Detail | No. HP | District Code | Village Code | Village ID Office | Keperluan | Keterangan`

Waktu input memakai zona waktu WITA (Asia/Makassar). Bila jam yang tampil terasa mundur
8 jam, zona waktu Spreadsheet perlu disetel lewat `File` → `Settings` → `Time zone` →
`(GMT+08:00) Makassar`. Setelan itu hanya memengaruhi tampilan; nilai yang tersimpan sudah
benar, sehingga seluruh baris lama ikut tampil benar setelah disetel. Nomor HP dan kode wilayah Office disimpan sebagai teks agar
angka nol di depan tidak hilang (contoh: `'010'`, `'001'`, `'0000010001'`). Kolom kode Office ini dapat langsung di-copy oleh petugas ke aplikasi pengolahan Office.

**Menindaklanjuti saran, aduan, dan pertanyaan.** Kolom `Keperluan` berisi salah satu dari
dua nilai. `Belum dikunjungi petugas Office` berarti warga melaporkan bahwa rumahnya belum
didatangi. `Lainnya` berarti warga menyampaikan saran, aduan, atau pertanyaan — isinya ada
di kolom `Keterangan`, dan nomor yang dapat dihubungi ada di kolom `No. HP`.

Baris `Lainnya` menunggu jawaban petugas. Tidak ada pemberitahuan otomatis ketika baris
seperti itu masuk, jadi spreadsheet perlu dibuka berkala agar tidak ada aduan yang
mengendap. Cara tercepat menemukannya: `Data` → `Create a filter`, lalu saring kolom
`Keperluan` pada nilai `Lainnya`.

**Mengunduh data:** menu `File` → `Download` → `Microsoft Excel (.xlsx)` atau `CSV`.

**Menyaring data:** blok baris judul, lalu menu `Data` → `Create a filter`. Penyaringan
per kecamatan atau per tanggal dilakukan dari ikon filter pada masing-masing kolom.

**Yang tidak boleh diubah**, karena aplikasi menulis berdasarkan posisi:

- nama sheet `Pendataan`;
- urutan dan jumlah kolom pada baris judul.

Menambah sheet baru untuk rekap, mewarnai baris, atau menambah kolom catatan **di sebelah
kanan** kolom `Keterangan` aman dilakukan. Kolom `Keperluan` dan `Keterangan` kini
dipakai aplikasi, jadi catatan petugas tidak boleh diletakkan di sana.

**Memberi akses ke petugas lain:** tombol `Share` pada spreadsheet, lalu tambahkan alamat
email petugas. Beri peran `Viewer` untuk yang hanya perlu membaca. Spreadsheet ini berisi
nama dan nomor HP warga, jadi akses diberikan seperlunya dan tidak disetel "anyone with
the link".

## 5. Poster QR

Berkas `poster-qr.png` pada lampiran berukuran 1080 x 1350 piksel dan siap dibagikan lewat
WhatsApp atau dicetak.

Poster dapat dibuat ulang kapan saja tanpa aplikasi desain: tambahkan `?cetak=1` di akhir
tautan form, buka di browser, lalu gunakan tombol unduh yang tersedia di halaman itu.

```text
https://script.google.com/a/~/macros/s/PLACEHOLDER_DEPLOYMENT_ID_REPLACE_AFTER_DEPLOY/exec?cetak=1
```

Halaman poster juga menyediakan tombol salin untuk caption WhatsApp.

## 6. Aturan pengisian

Aplikasi menolak data yang tidak memenuhi aturan berikut, dan menampilkan pesan di layar
warga. Daftar ini berguna saat mendampingi warga yang formulirnya gagal terkirim.

| Isian | Wajib | Aturan |
|---|---|---|
| Nama pelapor | Ya | Minimal 3 huruf |
| Nama kepala keluarga | Ya | Minimal 3 huruf |
| Kecamatan | Ya | Salah satu dari 8 kecamatan Kota Sample City |
| Kelurahan | Ya | Pilihan menyesuaikan kecamatan yang dipilih |
| RT | Ya | Angka 1-3 digit, contoh `1`, `02`, `003` |
| RW | Ya | Angka 1-3 digit |
| Alamat lengkap | Tidak | Maksimal 255 karakter |
| Nomor HP aktif | Ya | Diawali `08`, total 10-14 digit |
| Keperluan | Ya | Pilih `Belum dikunjungi petugas Office` atau `Lainnya` |
| Keterangan | Hanya untuk `Lainnya` | Saran, aduan, atau pertanyaan. Minimal 3 huruf, maksimal 500 |

Daftar 8 kecamatan, 43 kelurahan, serta pengodean wilayah mengacu pada master data resmi **Master File Desa (MFD) Office 2025 Semester 2 (Kode 0000 - Kota Sample City)**. Seluruh wilayah berstatus Kelurahan.

## 7. Pembagian tanggung jawab

Yang diserahkan adalah aplikasi yang sudah aktif beserta basis datanya. Batasannya sebagai
berikut, agar jelas siapa mengerjakan apa.

| Bagian | Penanggung jawab |
|---|---|
| Menyebarkan tautan dan poster QR ke masyarakat | Petugas Office |
| Membaca, menyaring, dan mengunduh data | Petugas Office |
| Mengatur siapa saja yang boleh membuka Spreadsheet | Petugas Office |
| Kode aplikasi, perbaikan, dan penambahan fitur | Pembuat aplikasi |
| Menjaga tautan form tetap aktif | Pembuat aplikasi |

Kode aplikasi tidak perlu dibuka maupun diubah oleh petugas. Bila ada isian yang ingin
ditambah, aturan validasi yang ingin diubah, atau tampilan yang ingin disesuaikan,
permintaan cukup disampaikan melalui kontak pada bagian akhir dokumen ini.

Perubahan pada kode dilakukan tanpa mengganti tautan form, sehingga poster dan QR yang
sudah beredar tetap berfungsi.

## 8. Jika ada kendala

| Gejala | Penyebab yang paling sering | Tindakan |
|---|---|---|
| Halaman form meminta login Google | Tautan yang dibagikan adalah tautan editor, bukan tautan `/exec` | Bagikan ulang tautan yang berakhiran `/exec` |
| Warga menekan Kirim, muncul pesan gagal | Koneksi internet warga terputus | Isian tetap tersimpan di layar; coba kirim ulang setelah sinyal kembali |
| Data tidak muncul di spreadsheet | Sheet aktif bukan `Pendataan`, atau nama sheet berubah | Pastikan nama sheet tetap `Pendataan` |
| QR tidak terbaca | Poster diperkecil terlalu jauh saat dicetak | Cetak minimal ukuran A5, atau gunakan tautan teks pada caption |
| Muncul banner Google di atas halaman | Bawaan platform Apps Script untuk aplikasi tanpa login | Tidak dapat dihilangkan dari kode; tidak mengganggu pengisian |

## 9. Catatan penting

- Data yang masuk bersifat pribadi. Pengunduhan dan penyebaran mengikuti ketentuan
  kerahasiaan statistik yang berlaku di Office.
- Aplikasi tidak mengirim notifikasi. Pemantauan dilakukan dengan membuka spreadsheet.
- Tidak ada biaya langganan. Aplikasi berjalan pada kuota Google Apps Script bawaan akun.
- Perubahan pada Spreadsheet bersifat langsung dan tanpa konfirmasi. Riwayat perubahan
  dapat ditelusuri melalui menu `File` → `Version history`.

## 10. Isi lampiran

| Berkas | Keterangan |
|---|---|
| `PANDUAN-PENGGUNAAN.pdf` | Dokumen ini |
| `poster-qr.png` | Poster QR 1080 x 1350 px siap dibagikan atau dicetak |
| `qr-form.png` | QR polos tautan form, untuk ditempel pada dokumen atau surat lain |

## 11. Kontak

Pertanyaan, kendala, maupun permintaan perubahan pada aplikasi dapat disampaikan kepada:

[Nama] — [nomor HP] — [alamat email]
