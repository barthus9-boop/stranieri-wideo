// STRANIERI — wspólny układ zgadywanek w stylu „E” (16.51; decyzje bartka 14 XII wieczorem: próbka E — baza „obecny styl,
// większy” + herb wyostrzany w zegarze, podpowiedzi co sekundę, lot z Polski na mapie, błysk i wstrząs przy „CZAS!”,
// koszulka z nazwiskiem przy odsłonie, krótko i w pętli — bez planszy z socialami na końcu).
// Używają: krzyzowka-5s, litera-po-literze, haslo-historia (wypelnij.js → wersja „e”). Zwraca gotowy index.html.
// Tekst w strefie bezpiecznej (x 120–780, y 288–1248); mapa i lot to tło. Efekty dźwiękowe: assets/sfx/*.mp3 (Pixabay,
// licencja na użytek komercyjny, bez wysokich tonów). Muzykę dokłada Instagram przy publikacji.
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r2 = x => Math.round(x * 100) / 100;

/**
 * o: { dur, kicker, tytul: [linia1, linia2], def, defEtykieta, n, slowo, odkryte: [{ i, t }], zegar: { start, sekund },
 *      herb (plik lokalny albo ''), skrot, chipy: [{ t, html }], mapa (wynik wspolne/mapa.js albo null), tLotu,
 *      tCzas, odslona, koszulka (plik albo ''), podpis (linia pod odpowiedzią), cta, audio (dodatkowy HTML, np. lektor) }
 */
function buduj(o) {
  const DUR = o.dur, TC = o.tCzas, n = Math.max(3, Math.min(12, o.n || String(o.slowo || '').length || 0));
  const GAP = n > 9 ? 6 : 8, KW = Math.min(78, Math.floor((660 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.3), KF = Math.round(KW * 0.86);
  const L = Array.from({ length: n }, (_, i) => (Array.isArray(o.litery) ? o.litery[i] : o.slowo ? [...o.slowo][i] : (i === 0 ? o.pierwsza : '')) || '');
  const odkryte = (o.odkryte || []).filter(x => x && x.i >= 0 && x.i < n && L[x.i]);
  const stale = new Set(odkryte.map(x => x.i));
  const kratki = L.map((c, i) => `<div class="kr${i === 0 ? ' p' : ''}"><b id="li${i}">${esc(c)}</b></div>`).join('');
  const Z = o.zegar || { start: 0.5, sekund: 5 }, cyfry = Array.from({ length: Z.sekund }, (_, i) => Z.sekund - i);
  const def = String(o.def || '');
  const defPx = def.length > 90 ? 34 : def.length > 60 ? 38 : 42;
  const chipy = (o.chipy || []).slice(0, 3);
  const seq = (o.defSeq || []).filter(x => x && x.tekst).slice(0, 5);
  const mapa = o.mapa;
  /* mapa przesunięta tak, by Polska stała pod zegarem (540, 1200); lot kończy się niżej — to tło, nie tekst */
  const mx = mapa ? 540 - mapa.pl[0] : 0, my = mapa ? 1200 - mapa.pl[1] : 0;
  const herb = o.herb ? `<img id="herbImg" src="${esc(o.herb)}" alt="">` : `<div id="herbImg" class="tar">${esc(o.skrot || '?')}</div>`;
  const koszulka = o.koszulka ? `<img src="${esc(o.koszulka)}" alt="">` : `<div class="kosz-z">${esc(String(o.slowo || '').slice(0, 12))}</div>`;
  const sfx = [];
  cyfry.forEach((c, i) => sfx.push(`<audio id="tik${i}" class="clip" src="assets/sfx/${i % 2 ? 'click' : 'click-soft'}.mp3" data-start="${r2(Z.start + i)}" data-duration="0.37" data-track-index="5" data-volume="0.5"></audio>`));
  sfx.push(`<audio id="uderz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="${r2(TC - 0.03)}" data-duration="2.1" data-track-index="6" data-volume="0.9"></audio>`);
  if (o.odslona) {
    sfx.push(`<audio id="wjazd" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(TC + 0.45)}" data-duration="0.55" data-track-index="5" data-volume="0.45"></audio>`);
    sfx.push(`<audio id="pop" class="clip" src="assets/sfx/pop.mp3" data-start="${r2(TC + 1.05)}" data-duration="0.6" data-track-index="7" data-volume="0.55"></audio>`);
  }
  sfx.push(`<audio id="wsz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(DUR - 0.55)}" data-duration="0.55" data-track-index="5" data-volume="0.4"></audio>`);
  const R = DUR - 0.6;   /* początek powrotu do 1. klatki */
  const js = `
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
const N = ${n}, STALE = ${JSON.stringify([...stale])}, CYF = ${JSON.stringify(cyfry)};
/* zegar: łuk ubywa, herb wyostrza się z każdą sekundą */
tl.fromTo('#luk', { attr: { 'stroke-dashoffset': 0 } }, { attr: { 'stroke-dashoffset': 855 }, duration: ${Z.sekund}, ease: 'none' }, ${Z.start});
tl.fromTo('#herbw', { filter: 'blur(22px)', scale: 0.9 }, { filter: 'blur(5px)', scale: 1, duration: ${Z.sekund}, ease: 'power1.inOut' }, ${Z.start});
CYF.forEach((c, i) => { const t = ${Z.start} + i;
  if (i) tl.fromTo('#c' + c, { opacity: 0, scale: 1.6 }, Object.assign({ opacity: 1, scale: 1, duration: 0.2, ease: 'power3.out' }, IR), t);
  tl.to('#c' + c, { opacity: 0, scale: 0.6, duration: 0.15, ease: 'power2.in' }, t + 0.82);
});
/* podpowiedzi */
${chipy.map((c, i) => `tl.fromTo('#ch${i}', { opacity: 0, x: 60 }, Object.assign({ opacity: 1, x: 0, duration: 0.3, ease: 'expo.out' }, IR), ${r2(c.t)});`).join('\n')}
${mapa ? `tl.set('#pinIn, #mapaCel', { opacity: 0 }, 0);
tl.to('#lot', { attr: { 'stroke-dashoffset': 0 }, duration: 0.9, ease: 'power2.inOut' }, ${r2(o.tLotu)});
tl.to('#mapaCel', { opacity: 1, duration: 0.3 }, ${r2(o.tLotu + 0.7)});
tl.fromTo('#pinIn', { opacity: 0, scale: 0, transformOrigin: '50% 100%' }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, IR), ${r2(o.tLotu + 0.85)});` : ''}
/* litery odkrywane w trakcie (podpowiedzi) */
${odkryte.map(x => `tl.fromTo('#li${x.i}', { opacity: 0, scale: 1.7 }, Object.assign({ opacity: 1, scale: 1, duration: 0.2, ease: 'power3.out' }, IR), ${r2(x.t)});`).join('\n')}
/* CZAS! — błysk i wstrząs */
tl.to('#zegar, .chip', { opacity: 0, duration: 0.1 }, ${r2(TC - 0.05)});
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.85, duration: 0.05 }, IR), ${TC});
tl.fromTo('#czas', { opacity: 0, scale: 1.9 }, Object.assign({ opacity: 1, scale: 1, duration: 0.14, ease: 'power4.out' }, IR), ${TC});
tl.fromTo('#swiat', { x: -16 }, Object.assign({ x: 16, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' }, IR), ${TC});
tl.set('#swiat', { x: 0 }, ${r2(TC + 0.3)});
tl.to('#czas', { opacity: 0, scale: 0.8, duration: 0.12, ease: 'power2.in' }, ${r2(TC + 0.35)});
tl.to('#blysk', { opacity: 0, duration: 0.2 }, ${r2(TC + 0.35)});
${o.odslona ? `/* odsłona: koszulka z nazwiskiem, litery, podpis; w karcie definicji — zachęta do komentarza */
tl.fromTo('#kosz', { opacity: 0, y: 220 }, Object.assign({ opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, IR), ${r2(TC + 0.45)});
for (let i = 0; i < N; i++) if (STALE.indexOf(i) < 0) tl.fromTo('#li' + i, { opacity: 0, scale: 1.6, filter: 'blur(6px)' }, Object.assign({ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.18, ease: 'power3.out' }, IR), ${r2(TC + 0.6)} + i * 0.06);
${mapa ? `tl.to('#mapaw', { opacity: 0.3, duration: 0.3 }, ${r2(TC + 0.4)});` : ''}
tl.to('#kosz', { opacity: 0, duration: 0.25, ease: 'power2.in' }, ${R});
${mapa ? `tl.to('#mapaw', { opacity: 0.8, duration: 0.3 }, ${R});` : ''}` : `/* bez odsłony (TikTok): wielkie „KTO TO?” i prośba o komentarz */
tl.fromTo('#ktoto', { opacity: 0, scale: 1.3 }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'power4.out' }, IR), ${r2(TC + 0.45)});
${mapa ? `tl.to('#mapaw', { opacity: 0.25, duration: 0.3 }, ${r2(TC + 0.4)});
tl.to('#mapaw', { opacity: 0.8, duration: 0.3 }, ${R});` : ''}
tl.to('#ktoto', { opacity: 0, duration: 0.2 }, ${R});`}
${seq.map((x, i) => `tl.set('#dsq${i}', { opacity: 0 }, 0);
tl.fromTo('#dsq${i}', { opacity: 0, y: 14 }, Object.assign({ opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, IR), ${r2(x.t)});
tl.to('#dsq${i}', { opacity: 0, duration: 0.15 }, ${r2(i < seq.length - 1 ? seq[i + 1].t - 0.15 : TC + 1.2)});`).join('\n')}
${seq.length ? `tl.to('#deft', { opacity: 0, duration: 0.15 }, ${r2(seq[0].t - 0.15)});` : `tl.to('#deft', { opacity: 0, duration: 0.15 }, ${r2(TC + 1.2)});`}
tl.fromTo('#cta', { opacity: 0 }, Object.assign({ opacity: 1, duration: 0.2 }, IR), ${r2(TC + 1.35)});
/* powrót do 1. klatki (pętla) */
for (let i = 0; i < N; i++) tl.to('#li' + i, { opacity: 0, duration: 0.15 }, ${R});
tl.to('#cta', { opacity: 0, duration: 0.15 }, ${R});
tl.to('#deft', { opacity: 1, duration: 0.2 }, ${r2(R + 0.15)});
${mapa ? `tl.to('#lot', { attr: { 'stroke-dashoffset': ${mapa.dlLuku} }, duration: 0.3 }, ${R});
tl.to('#pinIn, #mapaCel', { opacity: 0, duration: 0.15 }, ${R});` : ''}
tl.set('.chip', { opacity: 0 }, ${R});
tl.set('#luk', { attr: { 'stroke-dashoffset': 0 } }, ${r2(R + 0.1)});
tl.set('#herbw', { filter: 'blur(22px)', scale: 0.9 }, ${r2(R + 0.1)});
tl.set('#c' + CYF[0], { opacity: 1, scale: 1 }, ${r2(R + 0.1)});
tl.fromTo('#zegar', { opacity: 0, scale: 0.8 }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, IR), ${r2(R + 0.15)});
window.__timelines["main"] = tl;
tl.seek(0);`;
  return `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<!-- STRANIERI — zgadywanka w stylu E (16.51): ${esc(o.tytul.join(' '))}. Układ: wspolne/zgadywanka-e.js -->
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#060A18}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:#F3F5F8}
#scena{position:absolute;inset:0}
#swiat{position:absolute;inset:0}
#tlo{position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 58%,#1A2556 0%,#0B1233 55%,#060A18 100%)}
#mapaw{position:absolute;left:${mx}px;top:${my}px;opacity:.8;-webkit-mask-image:radial-gradient(ellipse 48% 46% at ${mapa ? mapa.pl[0] : 540}px ${mapa ? mapa.pl[1] : 590}px,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 48% 46% at ${mapa ? mapa.pl[0] : 540}px ${mapa ? mapa.pl[1] : 590}px,#000 55%,transparent 100%)}
#pasek{position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%)}
#blysk{position:absolute;inset:0;background:#F2C14E;opacity:0}
.kicker{position:absolute;left:120px;top:298px;font:700 28px SS;letter-spacing:.2em;color:#9FB3DA}
.znak{position:absolute;left:660px;top:292px;height:62px}
.tytul{position:absolute;left:120px;top:342px;font:800 150px/.84 SC}
.tytul i{font-style:normal;color:#E11D34}
#def{position:absolute;left:120px;width:660px;top:604px;height:176px;padding:20px 28px;border-radius:26px;background:rgba(8,13,32,.92);border:2px solid rgba(159,179,218,.25)}
#def small{display:block;font:800 28px SS;letter-spacing:.12em;color:#F2C14E}
#def .t{position:absolute;left:28px;right:28px;top:62px;font:650 ${defPx}px/1.15 SS}
#cta b{display:block;color:#fff;font:800 40px/1.1 SC;margin-bottom:4px}
#cta span{font:650 30px/1.15 SS}
#cta{opacity:0;color:#F2C14E}
.dsq{opacity:0}.dsq em{font-style:normal;color:#F2C14E}
.kratki{position:absolute;left:120px;width:660px;top:800px;display:flex;justify-content:center;gap:${GAP}px}
.kr{position:relative;width:${KW}px;height:${KH}px;border-radius:12px;background:rgba(243,245,248,.97);box-shadow:0 10px 26px rgba(0,0,0,.45)}
.kr b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 ${KF}px SC;color:#0b1020;opacity:0}
.kr.p b{color:#E11D34}
#zegar{position:absolute;left:120px;top:935px;width:300px;height:300px}
#zegar svg{position:absolute;inset:0;transform:rotate(-90deg)}
#herbw{position:absolute;left:60px;top:60px;width:180px;height:180px;display:flex;align-items:center;justify-content:center}
#herbw img{max-width:170px;max-height:170px;object-fit:contain}
#herbw .tar{width:150px;height:170px;border-radius:24px 24px 75px 75px;background:#22305F;display:flex;align-items:center;justify-content:center;font:800 76px SC;color:#fff}
.cyf{position:absolute;right:-6px;top:-6px;width:96px;height:96px;border-radius:50%;background:#E11D34;display:flex;align-items:center;justify-content:center;font:800 ${cyfry[0] >= 10 ? 60 : 70}px SC;color:#fff;opacity:0;box-shadow:0 6px 18px rgba(0,0,0,.5)}
#c${cyfry[0]}{opacity:1}
${cyfry.filter(c => c <= 2).map(c => '#c' + c).join(',')}{background:#F2C14E;color:#0b1020}
.chip{position:absolute;left:450px;width:330px;min-height:88px;border-radius:20px;background:rgba(8,13,32,.94);border:2px solid rgba(159,179,218,.25);padding:12px 18px;display:flex;align-items:center;gap:14px;opacity:0;font:800 36px/1.05 SC;color:#fff;letter-spacing:.01em}
.chip .fl{flex:none;width:54px;height:36px;border-radius:4px;overflow:hidden}
.chip .fl svg{width:54px;height:36px;display:block}
#ch0{top:940px}#ch1{top:1044px}#ch2{top:1148px}
#czas{position:absolute;left:120px;width:660px;top:960px;text-align:center;font:800 210px/1 SC;color:#0b1020;opacity:0;z-index:3}
#kosz{position:absolute;left:300px;top:940px;width:300px;height:300px;opacity:0;display:flex;align-items:center;justify-content:center}
#kosz img{width:300px;height:300px;object-fit:contain}
#kosz .kosz-z{font:800 60px SC;color:#fff}
#ktoto{position:absolute;left:120px;width:660px;top:950px;text-align:center;opacity:0}
#ktoto .d{font:800 170px/1 SC;color:#fff}#ktoto .d i{font-style:normal;color:#E11D34}
#ktoto .p{margin-top:16px;font:800 46px SC;color:#F2C14E}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<div id="scena" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0">
<div id="swiat">
<div id="tlo"></div>
${mapa ? `<div id="mapaw">${mapa.svg}</div>` : ''}
<div id="pasek"></div>
<div class="kicker">${esc(o.kicker)}</div>
<img class="znak" src="assets/znak-stranieri-bialy.png" alt="">
<div class="tytul">${esc(o.tytul[0])}<br><i>${esc(o.tytul[1])}</i></div>
<div id="def"><small>${esc(o.defEtykieta || 'KTO TO? · NASZ ZA GRANICĄ')}</small><div class="t" id="deft">${esc(def)}</div>${seq.map((x, i) => `<div class="t dsq" id="dsq${i}"><em>${esc(x.et || '')}</em> ${esc(x.tekst)}</div>`).join('')}<div class="t" id="cta">${o.odslona && o.podpis ? `<b>${esc(o.podpis)}</b>` : ''}<span>${esc(o.cta || 'Zgadłeś? Napisz nazwisko w komentarzu')}</span></div></div>
<div class="kratki">${kratki}</div>
<div id="zegar"><svg viewBox="0 0 300 300" width="300" height="300"><circle cx="150" cy="150" r="136" fill="rgba(10,17,48,.92)" stroke="rgba(255,255,255,.12)" stroke-width="14"/><circle id="luk" cx="150" cy="150" r="136" fill="none" stroke="#F2C14E" stroke-width="14" stroke-linecap="round" stroke-dasharray="855" stroke-dashoffset="0"/></svg>
<div id="herbw">${herb}</div>${cyfry.map(c => `<div class="cyf" id="c${c}">${c}</div>`).join('')}</div>
${chipy.map((c, i) => `<div class="chip" id="ch${i}">${c.html}</div>`).join('\n')}
${o.odslona ? `<div id="kosz">${koszulka}</div>` : `<div id="ktoto"><div class="d">KTO <i>TO?</i></div><div class="p">Pisz w komentarzu</div></div>`}
</div>
<div id="blysk"></div>
<div id="czas">CZAS!</div>
</div>
${sfx.join('\n')}
${o.audio || ''}
</div>
<script>${js}
</script>
</body>
</html>
`;
}
/** Chip z flagą kraju (kraje.js) albo sam tekst. */
function chipKraju(KR, kraj) {
  const k = KR.kraj({ kraj: kraj });
  if (!k) return esc(kraj || '');
  const fl = k.wzor ? KR.svgFlagi(k) : `<svg viewBox="0 0 3 2">${k.barwy.map((c, i) => k.uklad === 'v' ? `<rect x="${i * 3 / k.barwy.length}" width="${3 / k.barwy.length + 0.01}" height="2" fill="${c}"/>` : `<rect y="${i * 2 / k.barwy.length}" width="3" height="${2 / k.barwy.length + 0.01}" fill="${c}"/>`).join('')}</svg>`;
  return `<span class="fl">${fl}</span><span>${esc(kraj)}</span>`;
}
/** Efekty (wspolne/sfx, Pixabay) do assets/sfx katalogu rolki. */
function sfx(kat) {
  const fs = require('fs'), path = require('path');
  const z = path.join(kat, '..', 'wspolne', 'sfx'), c = path.join('assets', 'sfx');
  fs.mkdirSync(c, { recursive: true });
  try { fs.readdirSync(z).filter(f => /\.mp3$/.test(f)).forEach(f => fs.copyFileSync(path.join(z, f), path.join(c, f))); } catch (e) { /* bez efektów */ }
}
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;
/** Plik z naszego serwera (tylko stranieri.com.pl/foto|herb|notatka-foto) albo z dysku (próba) → assets/…; '' gdy nie ma. */
function pobierz(adres, plik) {
  const fs = require('fs'), https = require('https');
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) { try { fs.copyFileSync(adres, plik); return ok(plik); } catch (e) { return ok(''); } }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(c, b); ok(c); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const skrot = n => String(n || '').replace(/\b(FC|SC|AC|CF|SK|FK|BK|IF|SV|VfL|VfB|TSV|KS|AS|US|CD|UD|RC|SL|1\.)\b/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';
const lat = n => { const j = n % 10, s = n % 100; return n === 1 ? 'rok' : j >= 2 && j <= 4 && !(s >= 12 && s <= 14) ? 'lata' : 'lat'; };
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
module.exports = { buduj, chipKraju, esc, sfx, pobierz, skrot, lat, odm };
