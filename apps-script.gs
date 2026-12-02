/* Indsæt i Google-arket: Udvidelser → Apps Script. Udrul som webapp (Udfør som: mig, Adgang: Alle). */
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Data') || ss.insertSheet('Data');
  if (sh.getLastRow() === 0) sh.appendRow(['tid', 'navn', 'klasse', 'fag', 'færdighed', 'opgave', 'rigtig', 'ms', 'hjælp', 'niveau']);
  var rows = (d.rows || []).map(function (r) { return [r.t, r.p, r.g, r.s, r.k, r.i, r.ok, r.ms, r.h, r.lv]; });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  return ContentService.createTextOutput('ok');
}
