// Wypełnia szablon rolki „Polacy dnia / wczoraj” pod TikToka (15.51, z polacy-dnia) → index.html. Bez sieci, deterministycznie. TikTok pierwszy na planszy.
const fs = require('fs'), path = require('path');
const [, , szablon, dane, cel] = process.argv;
const D = JSON.parse(fs.readFileSync(dane, 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const opis = o => esc(o).replace(/(\d+ gole|gol|\d+ asysty|asysta)/g, '<span class="g">$1</span>');
const wiersze = D.top.slice(0, 5).map((z, i) => `<div class="wiersz${i === 0 ? ' pierwszy' : ''}" style="top:${i * 158}px"><div class="nr">${i + 1}</div><div class="os"><div class="naz">${esc(z.nazwisko)}</div><div class="klub">${esc([z.klub, z.liga].filter(Boolean).join(' · '))}</div></div><div class="co">${opis(z.opis)}</div></div>`).join('\n    ');
const liczby = [`<b>${D.naszych}</b> ${odm(D.naszych, 'nasz', 'naszych', 'naszych')}`, D.gole ? `<b>${D.gole}</b> ${odm(D.gole, 'gol', 'gole', 'goli')}` : '', D.asysty ? `<b>${D.asysty}</b> ${odm(D.asysty, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
/* 14.89 — plansza końcowa z socialami (wspólna z „Gol Polaka”) */
const SOC = require('../wspolne/sociale.js');
const sociale = SOC.html((Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice().sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok')), esc);
let h = fs.readFileSync(szablon, 'utf8').replace('{{DATA}}', esc(D.data)).replace('{{LICZBY}}', liczby).replace('{{WIERSZE}}', wiersze).replace('{{SOCIALE}}', sociale);
/* 15.39 — rano na Instagramie „Polacy wczoraj” (serwer wysyła dane.wczoraj; starsze dane bez pola — jak dotąd) */
if (D.wczoraj) h = h.replace('class="cz">DNIA</div>', 'class="cz">WCZORAJ</div>');
/* 15.85 — hak z odliczaniem: „TOP 5 · ODLICZAMY” od pierwszej klatki, potem duże cyfry 5…1 pod listą (przy każdym wierszu) */
const ileW = Math.min(5, (D.top || []).length);
h = h.replace('{{ODL}}', D.odliczanie && ileW >= 3 ? '<div class="odl" id="odl"><div class="odl-hak" id="odlHak"><b>TOP ' + ileW + '</b> · ODLICZAMY</div>' +
  Array.from({ length: ileW }, (_, i) => '<div class="odl-c" id="odl' + (i + 1) + '">' + (i + 1) + '</div>').join('') + '<div class="odl-p" id="odlP">MIEJSCE</div></div>' : '');
fs.writeFileSync(cel, h);
