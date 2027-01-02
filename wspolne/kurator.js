// STRANIERI — Kurator Mediów 85/15 (Wikidata ID Gate + Quality Gate >= 75 pkt + bezpieczne B-roll CC).
// Zero zdjęć Flashscore/API-Football — pobiera lokalnie zweryfikowane obrazy CC z Wikimedia Commons.
'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');

const UA = 'STRANIERI-wideo/2.0 (+https://stranieri.com.pl)';
const BLACKLIST = /(conference|konferencja|press|selfie|autograph|signature|woda|water|award|gala|trophy\s*ceremony|flag|logo|coat of arms|jersey|shirt|kit|map|diagram|grave|statue|cartoon|book|stamp|journalist|novinář|politician|sculptor|senator|writer)/i;
const AKCJA = /(gegen|vs\.?|match|uefa|league|cup|serie a|bundesliga|ekstraklasa|champions|europa|stadion|stadium|fc |ac |as |sc |górnik|lech|legia|pzpn|barcelona|porto|wolfsburg|atalanta|kasimpasa|seoul|kalamata|salzburg)/i;
const PILKA_ZAWODY = new Set(['Q937857', 'Q628099', 'Q12840545', 'Q18536342']);

// Zweryfikowane pełnoekranowe tła CC (stadiony, miasta, lotniska) na Wikimedia Commons
const TLA_CC = {
  bernabeu1: { file: 'Estadio_Santiago_Bernabéu_(01).jpg', credit: 'FOTO: WIKIMEDIA COMMONS / CC BY-SA' },
  bernabeu2: { file: 'Estadio_Santiago_Bernabéu_10.jpg', credit: 'FOTO: WIKIMEDIA COMMONS / CC BY-SA' },
  sanSiro: { file: 'San_Siro_by_Night.jpg', credit: 'B-ROLL CC · SAN SIRO NOCĄ' },
  dragao: { file: 'Estádio_do_Dragão_(8162792384).jpg', credit: 'B-ROLL CC · ESTÁDIO DO DRAGÃO' },
  portoNight: { file: 'Porto_by_Night_(21515728513).jpg', credit: 'B-ROLL CC · PORTO NOCĄ' },
  friuli: { file: 'Evento_allo_stadio_Friuli_-_panoramio.jpg', credit: 'B-ROLL CC · STADIO FRIULI' },
  warsawNight: { file: 'Warsaw_Night.jpg', credit: 'B-ROLL CC · WARSZAWA NOCĄ' },
  runwayNight: { file: 'Runway_Light_Trails_HSV_-_January_2014_(40736436222).jpg', credit: 'B-ROLL CC · LOTNISKO NOCĄ' },
  maracana: { file: 'Estádio_do_Maracanã_(3345360655).jpg', credit: 'B-ROLL CC · STADION NOCĄ' },
  campNou: { file: 'Camp_Nou_aerial_(cropped).jpg', credit: 'B-ROLL CC · BARCELONA' }
};

const KRAJ_TLO = {
  wlochy: ['sanSiro', 'friuli'],
  hiszpania: ['bernabeu1', 'campNou', 'bernabeu2'],
  portugalia: ['dragao', 'portoNight'],
  niemcy: ['sanSiro', 'warsawNight'],
  francja: ['sanSiro', 'portoNight'],
  anglia: ['sanSiro', 'runwayNight'],
  turcja: ['dragao', 'sanSiro'],
  grecja: ['dragao', 'portoNight'],
  usa: ['runwayNight', 'maracana'],
  korea: ['runwayNight', 'sanSiro'],
  katar: ['runwayNight', 'dragao'],
  austria: ['warsawNight', 'friuli'],
  polska: ['warsawNight', 'runwayNight']
};

const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toLowerCase().trim();
const bezTagow = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function httpJson(url, ms = 6000) {
  return new Promise((ok, zle) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return httpJson(new URL(res.headers.location, url).href, ms).then(ok, zle);
      }
      if (res.statusCode !== 200) { res.resume(); return zle(new Error('HTTP ' + res.statusCode)); }
      const ch = []; res.on('data', c => ch.push(c));
      res.on('end', () => { try { ok(JSON.parse(Buffer.concat(ch).toString('utf8'))); } catch (e) { zle(e); } });
    });
    req.on('error', zle);
    req.setTimeout(ms, () => { req.destroy(); zle(new Error('timeout')); });
  });
}

function pobierzPlik(url, cel, ms = 12000) {
  return new Promise(ok => {
    if (!url || process.env.OFFLINE === '1') return ok('');
    const req = https.get(url, { headers: { 'User-Agent': UA } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return pobierzPlik(new URL(res.headers.location, url).href, cel, ms).then(ok);
      }
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c));
      res.on('end', () => {
        const b = Buffer.concat(ch);
        if (b.length < 1500) return ok('');
        fs.mkdirSync(path.dirname(cel), { recursive: true });
        fs.writeFileSync(cel, b);
        ok(cel);
      });
    });
    req.on('error', () => ok(''));
    req.setTimeout(ms, () => { req.destroy(); ok(''); });
  });
}

async function wikidataPilkarz(imieNazwisko) {
  if (!imieNazwisko || process.env.OFFLINE === '1') return null;
  try {
    const sj = await httpJson('https://www.wikidata.org/w/api.php?action=wbsearchentities&search=' +
      encodeURIComponent(imieNazwisko) + '&language=pl&uselang=pl&limit=8&format=json');
    const ids = (sj.search || []).map(x => x.id).filter(Boolean);
    if (!ids.length) return null;
    const ej = await httpJson('https://www.wikidata.org/w/api.php?action=wbgetentities&ids=' +
      ids.join('|') + '&props=labels|descriptions|claims&languages=pl|en&format=json');
    const ents = ej.entities || {};
    let best = null, bestSc = -1;
    for (const id of ids) {
      const e = ents[id]; if (!e || !e.claims) continue;
      const cId = p => (e.claims[p] || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value && c.mainsnak.datavalue.value.id).filter(Boolean);
      const cStr = p => (e.claims[p] || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value).filter(v => typeof v === 'string');
      const occ = cId('P106');
      if (!occ.some(q => PILKA_ZAWODY.has(q))) continue;
      const pl = cId('P27').includes('Q36') || cId('P1532').includes('Q36');
      const cat = cStr('P373')[0] || '', p18 = cStr('P18')[0] || '';
      const sc = 100 + (pl ? 50 : 0) + (cat ? 25 : 0) + (p18 ? 15 : 0);
      if (sc > bestSc) { bestSc = sc; best = { qid: id, pl, cat, p18 }; }
    }
    return best;
  } catch (e) { return null; }
}

function ocenKandydata(c, klub, tryb, zKategorii) {
  const w = c.width || 0, h = c.height || 0, minSide = Math.min(w, h), ratio = h ? w / h : 0;
  const full = ((c.title || '') + ' ' + (c.desc || '')).toLowerCase();
  const lic = String(c.license || '').toUpperCase();
  const okLic = /(CC0|CC BY-SA|CC BY |CC-BY|PUBLIC DOMAIN|PDM|PD-)/.test(lic) && !/(NC|ND|NON-COMMERCIAL|FAIR USE)/.test(lic);
  if (!okLic || !/^image\/(jpeg|png|webp)$/i.test(c.mime || '') || minSide < 700 || ratio < 0.5 || ratio > 1.55 || BLACKLIST.test(c.title + ' ' + c.desc)) {
    return { ...c, score: 0, passed: false };
  }
  let sc = zKategorii ? 48 : 34;
  sc += minSide >= 1200 ? 18 : minSide >= 900 ? 14 : 8;
  sc += (ratio >= 0.6 && ratio <= 0.96) ? 14 : (ratio <= 1.28 ? 10 : 0);
  const yrs = (c.title + ' ' + (c.date || '')).match(/\b(19[5-9]\d|20[0-2]\d)\b/g);
  const yr = yrs ? Math.max(...yrs.map(Number)) : null;
  if (tryb === 'historia') { if (yr) sc += 10; }
  else { if (yr >= 2025) sc += 18; else if (yr >= 2023) sc += 12; else if (yr && yr <= 2020) sc -= 18; }
  const toks = String(klub || '').toLowerCase().split(/\s+/).filter(t => t.length >= 3 && !/^(fc|ac|as|sc|ks|gks)$/.test(t));
  if (toks.some(t => full.includes(t))) sc += 14;
  if (AKCJA.test(c.title + ' ' + c.desc)) sc += 8;
  sc = Math.max(0, Math.min(100, sc));
  return { ...c, score: sc, passed: sc >= 75 };
}

function mapujStrony(pages) {
  return (pages || []).map(p => {
    const info = (p.imageinfo && p.imageinfo[0]) || {}, meta = info.extmetadata || {};
    return {
      title: String(p.title || '').replace(/^File:/i, ''),
      thumbUrl: info.thumburl || info.url || '',
      width: info.width || 0, height: info.height || 0, mime: info.mime || '',
      license: bezTagow(meta.LicenseShortName && meta.LicenseShortName.value),
      author: bezTagow(meta.Artist && meta.Artist.value) || 'Wikimedia Commons',
      date: bezTagow(meta.DateTimeOriginal && meta.DateTimeOriginal.value),
      desc: bezTagow(meta.ImageDescription && meta.ImageDescription.value)
    };
  }).filter(c => c.thumbUrl);
}

/** Zwraca { plik, credit, score } dla piłkarza z Wikimedia (tylko >= 75 pkt), inaczej ''. */
async function szukajZdjeciaZawodnika(nazwa, klub, celPlik, o) {
  o = o || {};
  if (!nazwa || process.env.OFFLINE === '1' || o.offline) return null;
  if (fs.existsSync(celPlik) && fs.statSync(celPlik).size > 4000) {
    return { plik: celPlik, credit: 'FOTO: WIKIMEDIA COMMONS / CC', score: 85 };
  }
  try {
    const id = await wikidataPilkarz(nazwa);
    let kand = [], zKat = false;
    if (id && (id.cat || id.p18)) {
      zKat = true;
      const qs = [];
      if (id.cat) qs.push(httpJson('https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=' +
        encodeURIComponent('Category:' + id.cat) + '&gcmtype=file&gcmlimit=15&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1080&format=json')
        .then(j => mapujStrony(Object.values((j.query && j.query.pages) || {}))).catch(() => []));
      if (id.p18) qs.push(httpJson('https://commons.wikimedia.org/w/api.php?action=query&titles=' +
        encodeURIComponent('File:' + id.p18) + '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1080&format=json')
        .then(j => mapujStrony(Object.values((j.query && j.query.pages) || {}))).catch(() => []));
      kand = (await Promise.all(qs)).flat();
    }
    if (!kand.length && id) {
      const j = await httpJson('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=' +
        encodeURIComponent('"' + nazwa + '" ' + (klub || 'footballer')) + '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1080&format=json').catch(() => ({}));
      kand = mapujStrony(Object.values((j.query && j.query.pages) || {}));
    }
    const ocenione = kand.map(c => ocenKandydata(c, klub, o.tryb || 'aktualne', zKat)).filter(c => c.passed).sort((a, b) => b.score - a.score);
    const win = ocenione[0];
    if (!win) return null;
    const pobrane = await pobierzPlik(win.thumbUrl, celPlik);
    if (!pobrane) return null;
    const aut = String(win.author || 'WIKIMEDIA').replace(/[^A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż ._-]/g, '').trim().slice(0, 26) || 'WIKIMEDIA';
    const lic = String(win.license || 'CC BY-SA').trim().slice(0, 18);
    return { plik: pobrane, credit: ('FOTO: ' + aut + ' / ' + lic).toUpperCase(), score: win.score };
  } catch (e) { return null; }
}

/** Pobiera pełnoekranowe tło stadionowe / miejskie CC pod zadany klucz/kraj. */
async function pobierzTloCC(kluczLubKraj, celPlik, idx) {
  if (process.env.OFFLINE === '1') return null;
  if (fs.existsSync(celPlik) && fs.statSync(celPlik).size > 4000) {
    const t = TLA_CC[kluczLubKraj];
    return { plik: celPlik, credit: (t && t.credit) || 'B-ROLL CC · STADION' };
  }
  let entry = TLA_CC[kluczLubKraj];
  if (!entry) {
    const kn = norm(kluczLubKraj).replace(/[^a-z]/g, '');
    const pool = KRAJ_TLO[kn] || ['sanSiro', 'dragao', 'portoNight', 'warsawNight'];
    entry = TLA_CC[pool[(idx || 0) % pool.length]];
  }
  if (!entry) return null;
  const url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(entry.file) + '?width=1080';
  const ok = await pobierzPlik(url, celPlik);
  return ok ? { plik: ok, credit: entry.credit } : null;
}

module.exports = { szukajZdjeciaZawodnika, pobierzTloCC, wikidataPilkarz, TLA_CC };
