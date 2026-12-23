// Tempel di spreadsheet: Ekstensi > Apps Script. Token disimpan di Properti Skrip, bukan di kode.
var SHEET = 'Form Responses 1';
var KOLOM = ['cap waktu', 'tempat', 'alamat lengkap', 'status'];

function doGet(e) {
  var token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || !e.parameter.token || e.parameter.token !== token) return keluar({ error: 'unauthorized' });
  var v = SpreadsheetApp.getActive().getSheetByName(SHEET).getDataRange().getDisplayValues();
  var ambil = [];
  v[0].forEach(function (h, i) {
    if (KOLOM.some(function (k) { return String(h).trim().toLowerCase().indexOf(k) === 0; })) ambil.push(i);
  });
  // Nama, nomor telepon, dan nama orang tua tidak pernah dikirim
  return keluar({ values: v.map(function (r) { return ambil.map(function (i) { return r[i]; }); }) });
}
function keluar(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
