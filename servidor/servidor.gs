/**
 * Mestres da Taverna: aprendizado da comunidade e ranking.
 * Recebe resumos anônimos de partidas no topo e devolve só os totais.
 * Aprendizado: solo até 3º lugar, Duplas até 2º. O resto é recusado e não fica guardado.
 * Ranking: só quem escolhe participar. Os pontos são calculados aqui, nunca no programa.
 */
const ABA = 'partidas', LIMITE = 5000, POR_HORA = 1500;

function doPost(e) {
  let p; try { const t = e.postData.contents; if (t.length > 3000) return sai({ ok: false, descartado: true }); const b = JSON.parse(t); if (b && b.t) return sai(ranking(b)); p = limpa(b); } catch (x) { return sai({ ok: false, descartado: true }); }
  if (!p) return sai({ ok: false, descartado: true });
  const trava = LockService.getScriptLock(); if (!trava.tryLock(15000)) return sai({ ok: false });
  try {
    const c = CacheService.getScriptCache(), h = 'h' + Math.floor(Date.now() / 3600000), n = Number(c.get(h) || 0); if (n >= POR_HORA) return sai({ ok: false });
    const a = aba(), u = a.getLastRow(), v = u > 1 && a.getRange(2, 1, u - 1, 1).createTextFinder(p.id).matchEntireCell(true).findNext(); if (v) return sai({ ok: true });
    a.appendRow([p.id, p.m, p.l, p.p, p.h, p.c, p.x.join(' '), p.g.join(' ')]); c.put(h, String(n + 1), 3700);
    if (u > LIMITE + 200) a.deleteRows(2, u - LIMITE); return sai({ ok: true });
  } finally { trava.releaseLock(); }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.r === '1') return sai(tabela());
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
// ---------- Ranking ----------
const R_ABA = 'ranking', POR_DIA = 25, BONUS = { solo: [0, 20, 14, 10, 6], duo: [0, 20, 10] };
// 1 ponto por combate vencido + bônus de colocação; Modo Professor vale 1,5x
function pontos(m, l, v, prof) { return Math.round((v + (BONUS[m][l] || 0)) * (prof ? 1.5 : 1)); }
function mes(k) { const p = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM').split('-').map(Number), n = p[0] * 12 + p[1] - 1 - (k || 0); return Math.floor(n / 12) + '-' + ('0' + (n % 12 + 1)).slice(-2); }
function hoje() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd'); }
function nick(n) { n = String(n || '').normalize('NFC').replace(/\s+/g, ' ').trim(); return /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,19}$/u.test(n) ? n : ''; }
function quem(chave) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'rank' + chave).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 16); }

// Colunas: jogador, nick, mes, pontos, partidas, primeiros, professor, dia, partidasDia, ultimas, oculto
function ranking(b) {
  const ruim = { ok: false, descartado: true }; if (!/^[0-9a-f]{32}$/.test(b.k)) return ruim;
  const trava = LockService.getScriptLock(); if (!trava.tryLock(15000)) return { ok: false };
  try {
    const a = abaRank(), u = a.getLastRow(), L = u > 1 ? a.getRange(2, 1, u - 1, 11).getValues().map(function (r) { return r.map(String); }) : [], id = quem(b.k), M = mes(), D = hoje(); limpaCache();
    if (b.t === 'sair') { for (let i = L.length - 1; i >= 0; i--) if (L[i][0] === id) a.deleteRow(i + 2); return { ok: true }; }
    let n = nick(b.n); if (!n) return { ok: false, descartado: true, motivo: 'nick' };
    const usado = function (x) { return L.some(function (r) { return r[0] !== id && r[1].toLowerCase() === x.toLowerCase(); }); };
    if (usado(n)) { if (b.t === 'nick') return { ok: false, descartado: true, motivo: 'uso' }; const base = n.slice(0, 17); let q = 2; while (usado(base + ' ' + q) && q < 99) q++; n = base + ' ' + q; }
    let i = L.findIndex(function (r) { return r[0] === id && r[2] === M; }); const nova = i < 0, r = nova ? [id, n, M, '0', '0', '0', '0', D, '0', '', (L.find(function (x) { return x[0] === id; }) || [])[10] || ''] : L[i]; r[1] = n;
    if (b.t === 'jogo') {
      const max = b.m === 'solo' ? 8 : 4; if ((b.m !== 'solo' && b.m !== 'duo') || !/^[0-9a-f]{12}$/.test(b.id) || !Number.isInteger(b.l) || b.l < 1 || b.l > max || !Number.isInteger(b.v) || !Number.isInteger(b.c) || b.c < 5 || b.c > 30 || b.v < 0 || b.v > b.c) return ruim;
      const ult = r[9] ? r[9].split(' ') : []; if (ult.indexOf(b.id) >= 0 || L.some(function (x) { return x[0] === id && x[9].indexOf(b.id) >= 0; })) return { ok: true, repetida: true };
      if (r[7] !== D) { r[7] = D; r[8] = '0'; } if (Number(r[8]) >= POR_DIA) return { ok: true, limite: true };
      const g = pontos(b.m, b.l, b.v, b.p === true); r[3] = String(Number(r[3]) + g); r[4] = String(Number(r[4]) + 1); if (b.l === 1) r[5] = String(Number(r[5]) + 1); if (b.p === true) r[6] = String(Number(r[6]) + 1); r[8] = String(Number(r[8]) + 1); r[9] = ult.concat(b.id).slice(-60).join(' ');
    } else if (b.t !== 'nick') return ruim;
    if (nova) { if (L.length > 20000) return { ok: false }; a.appendRow(r); } else a.getRange(i + 2, 1, 1, 11).setValues([r]);
    return { ok: true, nick: n, pontos: Number(r[3]) };
  } finally { trava.releaseLock(); }
}

// Só o que todos podem ver. A coluna "oculto" (escreva sim) tira alguém da lista.
function tabela() {
  const c = CacheService.getScriptCache(), g = c.get('rank'); if (g) return JSON.parse(g);
  const a = abaRank(), u = a.getLastRow(), L = u > 1 ? a.getRange(2, 1, u - 1, 11).getValues() : [];
  const de = function (m, max) { return L.filter(function (r) { return String(r[2]) === m && Number(r[4]) > 0 && !String(r[10]).trim(); }).map(function (r) { return { i: String(r[0]).slice(0, 8), n: String(r[1]), p: Number(r[3]), j: Number(r[4]), u: Number(r[5]), f: Number(r[6]) }; }).sort(function (x, y) { return y.p - x.p || y.u - x.u || x.j - y.j; }).slice(0, max); };
  const o = { v: 1, mes: mes(), lista: de(mes(), 100), antes: { mes: mes(1), lista: de(mes(1), 10) } }, t = JSON.stringify(o); if (t.length < 95000) c.put('rank', t, 120); return o;
}
function limpaCache() { CacheService.getScriptCache().remove('rank'); }
function abaRank() {
  const s = SpreadsheetApp.getActiveSpreadsheet(); let a = s.getSheetByName(R_ABA);
  if (!a) { a = s.insertSheet(R_ABA); a.getRange('A:K').setNumberFormat('@'); a.appendRow(['jogador', 'nick', 'mes', 'pontos', 'partidas', 'primeiros', 'professor', 'dia', 'partidas do dia', 'ultimas', 'oculto']); a.setFrozenRows(1); }
  return a;
}
function sai(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
