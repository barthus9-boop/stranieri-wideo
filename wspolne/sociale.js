// STRANIERI — plansza końcowa rolek (14.89): ikony i nazwy kont. Facebook dochodzi sam, gdy serwer go poda (po konfiguracji).
// 15.41 — TikTok (@stranieri_pl, 2 XII); do 5 kont na planszy (z Facebookiem).
const SOC_IKONY = {
  tiktok: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a7.9 7.9 0 0 0 4.4 1.4V6.7a4.6 4.6 0 0 1-4.4-4.7z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="#fff" stroke="none"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/></svg>',
  bluesky: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M5.6 3.9c2.6 1.9 5.3 5.8 6.4 7.9 1-2.1 3.8-6 6.4-7.9 1.8-1.4 4.8-2.4 4.8 1 0 .7-.4 5.7-.6 6.5-.8 2.8-3.6 3.5-6.2 3.1 4.5.8 5.6 3.3 3.2 5.9-4.6 4.7-6.6-1.2-7.1-2.7l-.5-1.4-.5 1.4c-.5 1.5-2.5 7.4-7.1 2.7-2.4-2.6-1.3-5.1 3.2-5.9-2.6.4-5.4-.3-6.2-3.1C.6 10.6.2 5.6.2 4.9c0-3.4 3-2.4 4.8-1z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M14 8.5V6.8c0-.8.5-1 .9-1h2.5V2.1L14 2c-3.8 0-4.6 2.8-4.6 4.6v1.9H7v3.9h2.4V22H14v-9.6h3.1l.4-3.9H14z"/></svg>'
};
const SOC_NAZWY = { instagram: 'Instagram', tiktok: 'TikTok', x: 'X', bluesky: 'Bluesky', facebook: 'Facebook' };
const DOMYSLNE = [{ siec: 'instagram', nazwa: '@stranieri_pl' }, { siec: 'tiktok', nazwa: '@stranieri_pl' }, { siec: 'x', nazwa: '@stranieri_pl' }, { siec: 'bluesky', nazwa: '@stranieri.com.pl' }];
function html(lista, esc) {
  return (Array.isArray(lista) && lista.length ? lista : DOMYSLNE).filter(x => x && SOC_IKONY[x.siec] && x.nazwa).slice(0, 5)
    .map(x => `<div class="soc">${SOC_IKONY[x.siec]}<div><div class="sn">${SOC_NAZWY[x.siec]}</div><div class="sh">${esc(x.nazwa)}</div></div></div>`).join('');
}
module.exports = { html, SOC_IKONY, SOC_NAZWY, DOMYSLNE };
