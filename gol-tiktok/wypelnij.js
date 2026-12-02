// STRANIERI — wypełnia szablon rolki „Gol Polaka” pod TikToka (15.44, decyzje bartka 2 XII) → index.html projektu HyperFrames.
// Te same dane co gol-polaka (serwer, dane.json) + opcjonalnie `hak`: { l1, l2, l3 } — własny tekst pierwszej sekundy.
// Obrazki (herby, koszulka) pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie), zapisuje w assets/.
// Bez lektora i bez muzyki (dźwięk dobiera się w aplikacji TikToka). Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) {   /* próba lokalna: ścieżka na dysku */
      const c = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, c); return ok(c); } catch (e) { return ok(''); }
    }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(c, b); ok(c); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const KR = require('../wspolne/kraje.js');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const [hHome, hAway, hZaw, foto] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.herb, 'assets/herb-zaw.png'), pobierz(z.foto, /\.png(\?|$)/i.test(z.foto || '') ? 'assets/foto.png' : 'assets/foto.jpg')]);
  const img = (p, id) => p ? `<img${id ? ' id="' + id + '"' : ''} src="${p}" alt="" />` : '';
  const asy = D.typ === 'asysta';
  const ktory = Math.max(1, +D.ktory || 1);
  const slowo = asy ? 'ASYSTA!' : ktory === 2 ? 'DUBLET!' : ktory >= 3 ? 'HAT-TRICK!' : 'GOL!';
  const nasz = m.nasz === 'away' ? 'away' : 'home';
  const kob = !!z.kobieta;
  const kraj = KR.kraj(D);
  const nazwisko = z.nazwisko || z.nazwa || '';
  /* HAK (pierwsza sekunda): flaga + fakt. Domyślnie „POLAK STRZELA” + gdzie; `D.hak` nadpisuje (redakcja pisze sama). */
  const rozgr = m.liga ? KR.rozgrywki(m.liga).toUpperCase() : '';
  const kto = kob ? 'POLKA' : 'POLAK';
  const czyn = asy ? (kob ? 'ASYSTUJE' : 'ASYSTUJE') : ktory === 2 ? 'Z DUBLETEM' : ktory >= 3 ? 'Z HAT-TRICKIEM' : (kob ? 'STRZELA' : 'STRZELA');
  const h = D.hak && typeof D.hak === 'object' ? D.hak : {};
  const hak1 = String(h.l1 || (kto + ' ' + czyn)).toUpperCase();
  const hak2 = String(h.l2 || (kraj && kraj.zLigi ? kraj.w : rozgr) || 'ZA GRANICĄ').toUpperCase();
  const hak3 = String(h.l3 != null ? h.l3 : (String(m.home || '') + ' — ' + String(m.away || ''))).toUpperCase();
  /* osie czasu: hak 0–1,0 · GOL! 1,0–2,2 · koszulka + wynik 2,2–5,2 · licznik 5,2–6,7 · obserwuj 6,7–8,8 · powrót do haka 8,8–9,4 */
  const GDZIE = { liga: 'W LIDZE', puchar: 'W PUCHARZE', euro: 'W PUCHARACH' };
  const nr = s ? ((asy ? s.asysty : s.gole) || null) : null;
  const T = { gol: 1.0, zaw: 2.2 };
  T.wynik = +(T.zaw + 1.2).toFixed(2);
  T.zawKoniec = +(T.zaw + 3.0).toFixed(2);
  T.licz = nr ? T.zawKoniec : 0;
  T.obs = +((nr ? T.licz + 1.5 : T.zawKoniec)).toFixed(2);
  T.powrot = +(T.obs + 2.1).toFixed(2);
  const DL = +(T.powrot + 0.6).toFixed(2);
  const pxW = (t, max, szer) => Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * 0.44)));   /* hak: krój zwężony (SC) — szerzej */
  const px = (t, max, szer) => Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * 0.5)));
  const razem = s ? [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null)
    .map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ') + (s.etykieta ? ' · sezon ' + s.etykieta : '') : '';
  /* koszulka rysowana w szablonie (SVG): nazwisko + numer na plecach, barwa klubu albo granat STRANIERI — bez pliku z serwera */
  const koszulka = () => {
    const kol = /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#1B2A57', num = /^\d{1,2}$/.test(String(z.numer || '')) ? String(z.numer) : '';
    const nz = String(nazwisko).toUpperCase(), fz = Math.min(44, Math.floor(300 / Math.max(4, nz.length) * 1.7));
    return '<svg class="kosz" viewBox="0 0 300 300"><path d="M95 30 L125 18 Q150 34 175 18 L205 30 L270 72 L245 125 L215 108 L215 285 L85 285 L85 108 L55 125 L30 72 Z" fill="' + kol + '" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M125 18 Q150 34 175 18" fill="none" stroke="#E11D34" stroke-width="8"/>' +
      '<text x="150" y="112" text-anchor="middle" font-family="SC" font-weight="800" font-size="' + fz + '" fill="#fff">' + esc(nz) + '</text>' +
      (num ? '<text x="150" y="232" text-anchor="middle" font-family="SC" font-weight="800" font-size="118" fill="#fff">' + esc(num) + '</text>' : '') + '</svg>';
  };
  const map = {
    BARWA: /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#3A5088',
    FLAGA_V: KR.gradient(kraj, 90), AKCENT: KR.akcent(kraj),
    HAK1: esc(hak1), HAK2: esc(hak2), HAK3: esc(hak3), HAK1_PX: pxW(hak1, 178, 840), HAK2_PX: pxW(hak2, 132, 840),
    SLOWO: slowo, SLOWO_PX: px(slowo, 330, 840),
    MINUTA: esc(String(D.minuta || '').replace(/['′]/g, '') + '′' + (D.karny ? ' (k)' : '')),
    FOTO: foto ? img(foto) : koszulka(), HERB_ZAW: img(hZaw, 'herbZaw'),
    IMIE: esc(z.imie || ''), NAZWISKO: esc(nazwisko), NAZ_PX: px(nazwisko, 170, 840), KLUB: esc(z.klub || ''),
    LIGA: esc(m.liga || ''), HOME: esc(m.home || ''), AWAY: esc(m.away || ''), HERB_HOME: img(hHome), HERB_AWAY: img(hAway),
    NASZ_HOME: nasz === 'home' ? ' nasz' : '', NASZ_AWAY: nasz === 'away' ? ' nasz' : '',
    HG_PRZED: esc(m.przed ? m.przed.hg : m.hg), AG_PRZED: esc(m.przed ? m.przed.ag : m.ag), HG_PO: esc(m.hg), AG_PO: esc(m.ag),
    ZM_HOME: m.przed && +m.przed.hg !== +m.hg ? 'zm' : '', ZM_AWAY: m.przed && +m.przed.ag !== +m.ag ? 'zm' : '',
    NR: nr ? nr + '.' : '', LICZ_CO: asy ? 'ASYSTA' : 'GOL', LICZ_GDZIE: esc(s && GDZIE[s.grupa] ? GDZIE[s.grupa] + ' W SEZONIE' : 'W SEZONIE'), LICZ_RAZEM: esc(razem),
    DL: DL, T_GOL: T.gol, T_GOL_DL: +(T.zaw - T.gol + 0.1).toFixed(2), T_NAGL_DL: +(T.obs - T.gol).toFixed(2),
    T_ZAW: T.zaw, T_ZAW_DL: +(T.zawKoniec - T.zaw).toFixed(2), T_WYNIK: T.wynik,
    T_LICZ: T.licz || T.zawKoniec, T_LICZ_DL: nr ? +(T.obs - T.licz).toFixed(2) : 0.01,
    T_OBS: T.obs, T_OBS_DL: +(T.powrot - T.obs).toFixed(2), CZASY: JSON.stringify(T)
  };
  let html = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { html = html.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_0-9]+\}\}/.test(html)) { console.error('Niewypełnione pola: ' + html.match(/\{\{[A-Z_0-9]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, html);
  fs.writeFileSync('dlugosc.txt', String(DL));
  console.log('gol-tiktok: ' + DL + ' s · hak: ' + hak1 + ' / ' + hak2);
})();
