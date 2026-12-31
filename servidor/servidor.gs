/**
 * Mestres da Taverna: aprendizado da comunidade.
 * Recebe resumos anônimos de partidas no topo e devolve só os totais.
 * Regras: solo até 3º lugar, Duplas até 2º. O resto é recusado e não fica guardado.
 */
const ABA = 'partidas', LIMITE = 5000, POR_HORA = 1500;

function doPost(e) {
  let p; try { const t = e.postData.contents; if (t.length > 3000) return sai({ ok: false, descartado: true }); p = limpa(JSON.parse(t)); } catch (x) { return sai({ ok: false, descartado: true }); }
  if (!p) return sai({ ok: false, descartado: true });
  const trava = LockService.getScriptLock(); if (!trava.tryLock(15000)) return sai({ ok: false });
  try {
    const c = CacheService.getScriptCache(), h = 'h' + Math.floor(Date.now() / 3600000), n = Number(c.get(h) || 0); if (n >= POR_HORA) return sai({ ok: false });
    const a = aba(), u = a.getLastRow(), v = u > 1 && a.getRange(2, 1, u - 1, 1).createTextFinder(p.id).matchEntireCell(true).findNext(); if (v) return sai({ ok: true });
    a.appendRow([p.id, p.m, p.l, p.p, p.h, p.c, p.x.join(' '), p.g.join(' ')]); c.put(h, String(n + 1), 3700);
    if (u > LIMITE + 200) a.deleteRows(2, u - LIMITE); return sai({ ok: true });
  } finally { trava.releaseLock(); }
}

function doGet() {
  const c = CacheService.getScriptCache(), g = c.get('total'); if (g) return ContentService.createTextOutput(g).setMimeType(ContentService.MimeType.JSON);
  const a = aba(), u = a.getLastRow(), t = JSON.stringify(soma(u > 1 ? a.getRange(2, 1, u - 1, 8).getValues() : [])); if (t.length < 95000) c.put('total', t, 3600);
  return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.JSON);
}

// Aceita só o formato esperado; qualquer campo a mais é jogado fora
function limpa(p) {
  const card = /^[A-Za-z0-9_]{3,40}$/; if (!p || p.v !== 1 || !/^[0-9a-f]{24}$/.test(p.id) || (p.m !== 'solo' && p.m !== 'duo')) return null;
  if (!Number.isInteger(p.l) || p.l < 1 || p.l > (p.m === 'solo' ? 3 : 2)) return null; if (!/^\d{1,3}(\.\d{1,3}){1,3}$/.test(p.p)) return null;
  if (!Array.isArray(p.x) || p.x.length < 4 || p.x.length > 7 || !p.x.every(function (i) { return card.test(i); })) return null;
  if (!Array.isArray(p.g) || p.g.length < 5 || p.g.length > 25 || !p.g.every(function (n) { return Number.isInteger(n) && n >= 0 && n <= 7; })) return null;
  return { id: p.id, m: p.m, l: p.l, p: p.p, h: card.test(p.h) ? p.h : '', c: /^[a-z]{2,14}$/.test(p.c) ? p.c : '', x: p.x, g: p.g };
}

function soma(L) {
  const o = { v: 1, n: L.length, comps: {}, graus: { solo: [], duo: [] } }, G = { solo: [], duo: [] };
  L.forEach(function (r) {
    const m = r[1] === 'duo' ? 'duo' : 'solo', k = String(r[5]), X = String(r[6]).split(' ').filter(Boolean), g = String(r[7]).split(' ').map(Number);
    if (k) { const q = o.comps[k] = o.comps[k] || { n: 0, x: {} }; q.n++; X.filter(function (i, j) { return X.indexOf(i) === j; }).forEach(function (i) { q.x[i] = (q.x[i] || 0) + 1; }); }
    g.forEach(function (v, i) { if (v) (G[m][i + 1] = G[m][i + 1] || []).push(v); });
  });
  ['solo', 'duo'].forEach(function (m) { for (let t = 0; t < G[m].length; t++) { const a = (G[m][t] || []).sort(function (x, y) { return x - y; }); o.graus[m][t] = a.length ? [a[Math.floor(a.length / 2)], a.length] : 0; } });
  for (const k in o.comps) { const q = o.comps[k]; for (const i in q.x) if (q.x[i] < Math.max(2, q.n * 0.05)) delete q.x[i]; }
  return o;
}

function aba() {
  const s = SpreadsheetApp.getActiveSpreadsheet(); let a = s.getSheetByName(ABA);
  if (!a) { a = s.insertSheet(ABA); a.getRange('A:H').setNumberFormat('@'); a.appendRow(['id', 'modo', 'lugar', 'patch', 'heroi', 'composicao', 'mesa', 'graus']); a.setFrozenRows(1); }
  return a;
}
function sai(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
