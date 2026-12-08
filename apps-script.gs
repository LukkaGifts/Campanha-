/**
 * Lukka Awards 2026 · backend da votação (Google Apps Script)
 * Guarda cada voto numa planilha Google e devolve a contagem.
 * Um voto por aparelho: o mesmo "device" não vota duas vezes.
 */
var PRODUTOS = ['luminaria-coca','globo-bradesco','tote-plie','bolsa-avon','jaqueta',
                'bolsa-movida','tote-lenco','shoulder-xpg','toalha-enjoei','copo-avon'];

function aba_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Votos');
  if (!sh) {
    sh = ss.insertSheet('Votos');
    sh.appendRow(['Data e hora', 'Produto', 'Aparelho']);
  }
  return sh;
}

function contagem_(sh) {
  var counts = {}, total = 0;
  var rows = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues() : [];
  rows.forEach(function (r) {
    var p = r[0];
    if (PRODUTOS.indexOf(p) >= 0) { counts[p] = (counts[p] || 0) + 1; total++; }
  });
  return { counts: counts, total: total };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return json_(contagem_(aba_()));
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var produto = String(data.product || '');
    var aparelho = String(data.device || '').slice(0, 80);
    var sh = aba_();
    if (PRODUTOS.indexOf(produto) < 0 || !aparelho) {
      return json_({ ok: false, reason: 'invalido' });
    }
    var last = sh.getLastRow();
    if (last > 1) {
      var vals = sh.getRange(2, 2, last - 1, 2).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (vals[i][1] === aparelho) {
          var c = contagem_(sh);
          return json_({ ok: false, reason: 'ja_votou', product: vals[i][0], counts: c.counts, total: c.total });
        }
      }
    }
    sh.appendRow([new Date(), produto, aparelho]);
    var c2 = contagem_(sh);
    return json_({ ok: true, product: produto, counts: c2.counts, total: c2.total });
  } finally {
    lock.releaseLock();
  }
}
