/**
 * Form Layanan Pendataan — backend Apps Script.
 * Web app: doGet() tampilkan form, doPost() terima JSON & simpan ke Spreadsheet.
 * Database: satu sheet "Pendataan" — Waktu Input + 10 field + 3 field kode Office.
 *
 * Sumber data lokasi & kode wilayah:
 *   Master File Desa (MFD) Office 2025 Semester 2 — Kota Sample City (0000).
 *   8 kecamatan, 43 kelurahan (100% berstatus Kelurahan).
 */

var SPREADSHEET_ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIj';

var SHEET_NAME = 'Pendataan';

var LOKASI = {
  'District A': ['Village A1', 'Village A2', 'Village A3'],
  'District B': ['Village B1', 'Village B2'],
  'District C': ['Village C1', 'Village C2', 'Village C3', 'Village C4']
};

var MFD_KODE = {
  'District A': {
    kdKec: '010',
    kel: {
      'Village A1': { kdKel: '001', idDesa: '0000010001' },
      'Village A2': { kdKel: '002', idDesa: '0000010002' },
      'Village A3': { kdKel: '003', idDesa: '0000010003' }
    }
  },
  'District B': {
    kdKec: '020',
    kel: {
      'Village B1': { kdKel: '001', idDesa: '0000020001' },
      'Village B2': { kdKel: '002', idDesa: '0000020002' }
    }
  },
  'District C': {
    kdKec: '030',
    kel: {
      'Village C1': { kdKel: '001', idDesa: '0000030001' },
      'Village C2': { kdKel: '002', idDesa: '0000030002' },
      'Village C3': { kdKel: '003', idDesa: '0000030003' },
      'Village C4': { kdKel: '004', idDesa: '0000030004' }
    }
  }
};


var HEADERS = [
  'Waktu Input', 'Nama Pelapor', 'Nama Kepala Keluarga',
  'Kecamatan', 'Kelurahan', 'RT', 'RW', 'Alamat Detail', 'No. HP',
  'District Code', 'Village Code', 'Village ID',
  'Keperluan', 'Keterangan'
];

// Daftar pilihan keperluan. Sengaja tidak dibaca dari payload browser.
// 'Lainnya' adalah kanal saran, aduan, dan pertanyaan warga; isinya masuk kolom Keterangan.
var STATUS_LAPOR = ['Belum dikunjungi petugas Office', 'Lainnya'];
var STATUS_LAPOR_MANUAL = 'Lainnya';

var PESAN_GAGAL = 'Data belum dapat disimpan. Coba lagi beberapa saat.';

function doGet(e) {
  var posterMode = Boolean(e && e.parameter && e.parameter.cetak === '1');
  var exportMode = Boolean(e && e.parameter && e.parameter.export === '1');
  var page = HtmlService.createTemplateFromFile(posterMode ? 'QR' : 'Index');
  page.POSTER_MODE = posterMode;
  page.EXPORT_MODE = exportMode;
  return page
    .evaluate()
    .setTitle('Layanan Pendataan | kantor wilayah')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Tautan yang dibagikan ke publik (QR, poster, caption).
 *
 * Bentuk `/a/~/` menyelesaikan kegagalan membuka form pada browser yang sedang login
 * lebih dari satu akun Google; URL `/exec` biasa diresolusi di bawah akun yang aktif dan
 * berhenti dengan error akses berkas Drive sebelum halaman sempat dijalankan. Bentuk ini
 * tidak didokumentasikan resmi oleh Google, jadi dipakai sebagai workaround kompatibilitas
 * dan sengaja diletakkan di satu tempat saja supaya mudah dicabut.
 *
 * deploymentId tetap diambil dari layanan, bukan ditulis manual, agar tautan tidak rusak
 * ketika deployment diperbarui.
 */
function getPublicFormUrl() {
  return ScriptApp.getService().getUrl()
    .replace('https://script.google.com/macros/', 'https://script.google.com/a/~/macros/');
}

/**
 * Tautan pendek yang dicetak pada poster dan caption WhatsApp.
 *
 * Hanya untuk dibaca dan diketik manusia. QR sengaja tetap membungkus URL penuh dari
 * getPublicFormUrl(), supaya jalur pemindaian — cara utama warga membuka form — tidak
 * bergantung pada layanan pihak ketiga. Bila pemendek tautan mati atau diblokir, yang
 * rusak hanya teks tercetak, sedangkan QR tetap bekerja.
 *
 * Isi dengan tautan yang mengarah ke URL /a/~/, bukan /macros/ biasa. Kosongkan untuk
 * kembali mencetak URL penuh.
 */
var SHORT_FORM_URL = 'https://';

function getDisplayFormUrl() {
  return SHORT_FORM_URL || getPublicFormUrl();
}

// Sertakan file pendukung (qrcode library) ke dalam halaman
function include(file) {
  return HtmlService.createHtmlOutputFromFile(file).getContent();
}

/**
 * Cari kode wilayah MFD dari nama kecamatan & kelurahan.
 * Toleran terhadap beda huruf besar-kecil, spasi, dan tanda hubung, sehingga baris
 * warisan berejaan lama (Sukanaeyo, Kadolokatapi, Bonebone) tetap dikenali.
 */
function cariKodeMfd(rawKec, rawKel) {
  var kec = String(rawKec == null ? '' : rawKec).trim().toLowerCase();
  var kel = String(rawKel == null ? '' : rawKel).trim().toLowerCase().replace(/[\s\-]/g, '');
  if (!kec || !kel) return null;

  var kecKey = Object.keys(MFD_KODE).find(function (k) { return k.toLowerCase() === kec; });
  if (!kecKey) return null;

  var mfdKec = MFD_KODE[kecKey];
  var kelKey = Object.keys(mfdKec.kel).find(function (k) {
    return k.toLowerCase().replace(/[\s\-]/g, '') === kel;
  });
  if (!kelKey) return null;

  return {
    kdKec: mfdKec.kdKec,
    kdKel: mfdKec.kel[kelKey].kdKel,
    idDesa: mfdKec.kel[kelKey].idDesa
  };
}

function borderStyle() {
  return (SpreadsheetApp.BorderStyle && SpreadsheetApp.BorderStyle.SOLID)
    ? SpreadsheetApp.BorderStyle.SOLID
    : null;
}

function formatHeader(sheet) {
  var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setBackground('#075E8A');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');
  headerRange.setFontFamily('Arial');
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment('center');
  headerRange.setVerticalAlignment('middle');
  headerRange.setWrap(true);
  try {
    sheet.setRowHeight(1, 34);
  } catch (e) {}
}

/**
 * Pastikan baris judul benar sebelum data ditulis. Dipanggil pada setiap submit, jadi
 * sengaja murah: satu pembacaan, dan hanya menulis bila baris judul memang berbeda.
 */
function ensureHeaders(sheet) {
  var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  var current = headerRange.getValues()[0];
  for (var i = 0; i < HEADERS.length; i++) {
    if (String(current[i]).trim() !== HEADERS[i]) {
      headerRange.setValues([HEADERS]);
      formatHeader(sheet);
      return;
    }
  }
}

/**
 * Rapikan satu baris yang baru masuk. Biayanya tetap, tidak tumbuh seiring jumlah data.
 */
function formatBarisBaru(sheet, rowIndex) {
  var row = sheet.getRange(rowIndex, 1, 1, HEADERS.length);
  row.setFontFamily('Arial');
  row.setFontSize(10);
  row.setFontColor('#17324D');
  row.setVerticalAlignment('middle');
  row.setBackground('#FFFFFF');

  sheet.getRange(rowIndex, 1, 1, 1).setHorizontalAlignment('center');
  sheet.getRange(rowIndex, 2, 1, 4).setHorizontalAlignment('left');
  sheet.getRange(rowIndex, 6, 1, 2).setHorizontalAlignment('center').setNumberFormat('@');
  sheet.getRange(rowIndex, 8, 1, 1).setHorizontalAlignment('left').setWrap(true);
  sheet.getRange(rowIndex, 9, 1, 1).setHorizontalAlignment('center').setNumberFormat('@');
  sheet.getRange(rowIndex, 10, 1, 3).setHorizontalAlignment('center').setNumberFormat('@');
  sheet.getRange(rowIndex, 13, 1, 1).setHorizontalAlignment('left');
  sheet.getRange(rowIndex, 14, 1, 1).setHorizontalAlignment('left').setWrap(true);

  try {
    row.setBorder(true, true, true, true, true, true, '#D7E2EA', borderStyle());
  } catch (e) {}
}

/**
 * Samakan zona waktu Spreadsheet dengan zona waktu project (Asia/Makassar).
 *
 * Kolom "Waktu Input" menyimpan Date, yaitu titik waktu absolut. Yang menentukan jam yang
 * terbaca petugas adalah setelan zona waktu Spreadsheet, bukan appsscript.json. Bila
 * Spreadsheet masih GMT, seluruh baris tampil 8 jam lebih awal walau nilainya benar.
 *
 * Dijalankan manual dari editor Apps Script. Sekali jalan cukup, dan seluruh baris lama
 * ikut tampil benar karena nilainya memang tidak pernah salah.
 */
function setelZonaWaktu() {
  var target = 'Asia/Makassar';
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sebelum = ss.getSpreadsheetTimeZone();
  if (sebelum === target) {
    console.log('Zona waktu Spreadsheet sudah ' + target + '. Tidak ada yang diubah.');
    return sebelum;
  }
  ss.setSpreadsheetTimeZone(target);
  console.log('Zona waktu Spreadsheet diubah dari ' + sebelum + ' menjadi ' + ss.getSpreadsheetTimeZone() + '.');
  return ss.getSpreadsheetTimeZone();
}

/**
 * Perawatan manual seluruh sheet: rapikan tampilan tabel dan isi kode Office yang kosong
 * pada baris warisan. Dijalankan dari editor Apps Script, bukan dari permintaan HTTP.
 *
 * Backfill hanya menyentuh kolom J:L. Kolom lain tidak pernah ditulis ulang, karena
 * getValues() mengembalikan teks tanpa apostrof pengaman: menulisnya kembali akan
 * menghidupkan nilai yang menyerupai formula dan membuang nol depan pada No. HP.
 */
function rapikanSheet(sheet) {
  if (!sheet) {
    sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  }
  var maxRows = (sheet.getMaxRows ? sheet.getMaxRows() : 100);
  var lastRow = Math.max(1, sheet.getLastRow ? sheet.getLastRow() : 1);

  // Hapus freeze column (garis abu-abu tebal pembatas di antara kolom I dan J)
  try {
    sheet.setFrozenColumns(0);
    sheet.setFrozenRows(1);
  } catch (e) {}

  // Hapus banding / alternating colors lama yang terpotong di kolom I
  try {
    if (sheet.getBandings) {
      var bandings = sheet.getBandings();
      for (var b = 0; b < bandings.length; b++) {
        bandings[b].remove();
      }
    }
  } catch (e) {}

  // Bersihkan border lama, dibatasi A:N agar kolom catatan tambahan petugas tidak ikut
  try {
    sheet.getRange(1, 1, maxRows, HEADERS.length).setBorder(false, false, false, false, false, false);
  } catch (e) {}

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  formatHeader(sheet);

  if (lastRow > 1) {
    var numDataRows = lastRow - 1;

    // Backfill kode Office: baca nama wilayah dan kolom kode saja, tulis balik kolom kode saja.
    var wilayah = sheet.getRange(2, 4, numDataRows, 2).getValues();
    var kodeRange = sheet.getRange(2, 10, numDataRows, 3);
    var kode = kodeRange.getValues();

    var updated = false;
    for (var r = 0; r < numDataRows; r++) {
      if (kode[r][0] && kode[r][1] && kode[r][2]) continue;
      var mfd = cariKodeMfd(wilayah[r][0], wilayah[r][1]);
      if (!mfd) continue;
      if (!kode[r][0]) { kode[r][0] = mfd.kdKec; updated = true; }
      if (!kode[r][1]) { kode[r][1] = mfd.kdKel; updated = true; }
      if (!kode[r][2]) { kode[r][2] = mfd.idDesa; updated = true; }
    }
    if (updated) {
      // Format teks dipasang lebih dulu agar nol depan kode wilayah tidak hilang saat ditulis.
      kodeRange.setNumberFormat('@');
      kodeRange.setValues(kode);
    }

    var dataRange = sheet.getRange(2, 1, numDataRows, HEADERS.length);
    dataRange.setFontFamily('Arial');
    dataRange.setFontSize(10);
    dataRange.setFontColor('#17324D');
    dataRange.setVerticalAlignment('middle');
    dataRange.setBackground('#FFFFFF');

    sheet.getRange(2, 1, numDataRows, 1).setHorizontalAlignment('center');
    sheet.getRange(2, 2, numDataRows, 4).setHorizontalAlignment('left');
    sheet.getRange(2, 6, numDataRows, 2).setHorizontalAlignment('center').setNumberFormat('@');
    sheet.getRange(2, 8, numDataRows, 1).setHorizontalAlignment('left').setWrap(true);
    sheet.getRange(2, 9, numDataRows, 1).setHorizontalAlignment('center').setNumberFormat('@');
    sheet.getRange(2, 10, numDataRows, 3).setHorizontalAlignment('center').setNumberFormat('@');
    sheet.getRange(2, 13, numDataRows, 1).setHorizontalAlignment('left');
    sheet.getRange(2, 14, numDataRows, 1).setHorizontalAlignment('left').setWrap(true);
  }

  // Border tabel satu kesatuan A1:N sehingga sudut kanan berada di kolom N
  try {
    sheet.getRange(1, 1, lastRow, HEADERS.length)
      .setBorder(true, true, true, true, true, true, '#D7E2EA', borderStyle());
  } catch (e) {}

  try {
    sheet.autoResizeColumns(1, HEADERS.length);
  } catch (e) {}
}

/**
 * Simpan satu baris data ke sheet.
 * Dipanggil langsung dari halaman lewat google.script.run, dan lewat doPost()
 * untuk pemanggil non-browser. Mengembalikan objek biasa, bukan respons HTTP.
 */
function simpanData(d) {
  var out = { ok: false, errors: [] };
  var errors = validasi(d);
  if (errors.length) { out.errors = errors; return out; }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    console.error('simpanData gagal mendapatkan lock penulisan');
    out.errors = [PESAN_GAGAL];
    return out;
  }

  try {
    var mfd = cariKodeMfd(d.kecamatan, d.kelurahan) || { kdKec: '', kdKel: '', idDesa: '' };
    var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Baris judul dipastikan lebih dulu; pada sheet kosong appendRow akan mengisi baris 1.
    ensureHeaders(sheet);
    sheet.appendRow([
      new Date(),
      sheetValue(d.namaPelapor), sheetValue(d.namaKrt),
      sheetValue(d.kecamatan), sheetValue(d.kelurahan),
      sheetValue(d.rt), sheetValue(d.rw),
      sheetValue(d.alamatDetail || ''),
      "'" + String(d.noHp).replace(/[\s\-]/g, ''),
      "'" + mfd.kdKec,
      "'" + mfd.kdKel,
      "'" + mfd.idDesa,
      sheetValue(d.statusLapor),
      sheetValue(d.statusLapor === STATUS_LAPOR_MANUAL ? (d.statusLaporLainnya || '') : '')
    ]);
    formatBarisBaru(sheet, sheet.getLastRow());
    out.ok = true;
  } catch (err) {
    console.error('simpanData gagal memproses permintaan');
    out.errors = [PESAN_GAGAL];
  } finally {
    lock.releaseLock();
  }
  return out;
}

function doPost(e) {
  try {
    return json(simpanData(JSON.parse(e.postData.contents)));
  } catch (err) {
    console.error('doPost gagal membaca payload');
    return json({ ok: false, errors: [PESAN_GAGAL] });
  }
}

function validasi(d) {
  var errors = [];
  if (!d.namaPelapor || String(d.namaPelapor).trim().length < 3) errors.push('Nama pelapor wajib diisi (minimal 3 huruf).');
  if (!d.namaKrt || String(d.namaKrt).trim().length < 3) errors.push('Nama kepala keluarga wajib diisi (minimal 3 huruf).');
  if (!LOKASI[d.kecamatan]) errors.push('Pilih kecamatan yang tersedia.');
  if (!d.kelurahan || !LOKASI[d.kecamatan] || LOKASI[d.kecamatan].indexOf(d.kelurahan) === -1) errors.push('Pilih kelurahan yang sesuai dengan kecamatan.');
  if (!/^\d{1,3}$/.test(String(d.rt))) errors.push('RT harus angka 1-3 digit (contoh: 1, 02, 003).');
  if (!/^\d{1,3}$/.test(String(d.rw))) errors.push('RW harus angka 1-3 digit (contoh: 1, 02, 003).');
  if (d.alamatDetail && String(d.alamatDetail).length > 255) errors.push('Alamat detail maksimal 255 karakter.');
  if (!/^08\d{8,12}$/.test(String(d.noHp).replace(/[\s\-]/g, ''))) errors.push('Nomor HP harus diawali 08, total 10-14 digit (contoh: 081234567890).');
  if (STATUS_LAPOR.indexOf(d.statusLapor) === -1) errors.push('Pilih keperluan yang tersedia.');
  if (d.statusLapor === STATUS_LAPOR_MANUAL) {
    var keterangan = String(d.statusLaporLainnya == null ? '' : d.statusLaporLainnya).trim();
    if (keterangan.length < 3) errors.push('Tuliskan saran, aduan, atau pertanyaan (minimal 3 huruf).');
    if (keterangan.length > 500) errors.push('Isian saran, aduan, atau pertanyaan maksimal 500 karakter.');
  }
  return errors;
}

function sheetValue(value) {
  var text = value == null ? '' : String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
