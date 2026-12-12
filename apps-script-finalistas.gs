/**
 * Lukka Awards 2026 · Finalistas · backend (Google Apps Script)
 * Use numa planilha NOVA (separada da votação interna).
 * Guarda: data, produto votado, @ do Instagram e aparelho.
 * Regras: 1 voto por @ do Instagram e 1 voto por aparelho.
 * A contagem só é devolvida com a chave da equipe (?chave=...), para o
 * resultado não ficar público durante a campanha.
 */
var FINALISTAS = ['globo-bradesco', 'tote-plie', 'tote-stanley', 'bolsa-movida'];
var CHAVE_EQUIPE = 'troque-esta-chave';   // mude antes de publicar

function aba_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Participantes');
  if (!sh) {
    sh = ss.insertSheet('Participantes');
    sh.appendRow(['Data e hora', 'Produto', 'Instagram', 'Aparelho', 'Aceite do regulamento']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function arroba_(v) {
  var s = String(v || '').trim().toLowerCase().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[\/?#].*$/, '');
  return /^[a-z0-9._]{1,30}$/.test(s) ? '@' + s : '';
}

function contagem_(sh) {
  var counts = {}, total = 0, last = sh.getLastRow();
  var rows = last > 1 ? sh.getRange(2, 2, last - 1, 1).getValues() : [];
  rows.forEach(function (r) {
    if (FINALISTAS.indexOf(r[0]) >= 0) { counts[r[0]] = (counts[r[0]] || 0) + 1; total++; }
  });
  return { counts: counts, total: total };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (e && e.parameter && e.parameter.chave === CHAVE_EQUIPE) {
    var sh = aba_(), out = contagem_(sh);
    if (e.parameter.lista) {
      var last = sh.getLastRow();
      var rows = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
      out.participantes = rows.map(function (r) {
        return { data: r[0] instanceof Date ? r[0].toISOString() : String(r[0]), produto: r[1], instagram: r[2] };
      });
    }
    return json_(out);
  }
  return json_({ ok: true });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    var produto = String(d.product || '');
    var insta = arroba_(d.instagram);
    var aparelho = String(d.device || '').slice(0, 80);
    if (FINALISTAS.indexOf(produto) < 0 || !insta || !aparelho || d.aceite !== true) {
      return json_({ ok: false, reason: 'invalido' });
    }
    var sh = aba_(), last = sh.getLastRow();
    if (last > 1) {
      var vals = sh.getRange(2, 2, last - 1, 3).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (vals[i][1] === insta) return json_({ ok: false, reason: 'insta_repetido', product: vals[i][0] });
        if (vals[i][2] === aparelho) return json_({ ok: false, reason: 'ja_votou', product: vals[i][0] });
      }
    }
    sh.appendRow([new Date(), produto, insta, aparelho, 'Sim']);
    return json_({ ok: true, product: produto, instagram: insta });
  } finally {
    lock.releaseLock();
  }
}
