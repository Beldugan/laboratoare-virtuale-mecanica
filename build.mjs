// Construiește portalul: fiecare laborator într-un singur app.js (merge și offline), paginile
// clasei/modulelor în stilul portalului „Autovehicule rutiere” și scriptul Apps Script (server/Code.gs).
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { PORTAL } from './src/core/portal.js';

const OUT = process.argv[2] || '.';
const CLS = 'clasa-9';
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
if (path.resolve(OUT) !== path.resolve('.')) for (const f of ['stil.css', 'lab.css', 'icon.svg']) fs.copyFileSync(path.join('assets', f), path.join(OUT, 'assets', f));
const only = process.env.LAB ? process.env.LAB.split(',') : null;

const ro = (d) => new Date(d + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ready = (id) => fs.existsSync(`src/labs/${id}.js`);

for (const [k, d] of Object.entries(PORTAL.discipline)) {
  for (const l of d.lucrari) {
    if (!ready(l.id) || (only && !only.includes(l.id))) continue;
    const dir = path.join(OUT, CLS, l.id);
    fs.mkdirSync(dir, { recursive: true });
    await esbuild.build({ entryPoints: [`src/labs/${l.id}.js`], bundle: true, minify: true, format: 'iife', outfile: path.join(dir, 'app.js'), logLevel: 'warning', legalComments: 'none', define: { __LV_TEST__: process.env.LV_TEST ? 'true' : 'false' } });
    fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.scurt)} – ${esc(l.t)}</title><link rel="icon" href="../../assets/icon.svg">
<link rel="stylesheet" href="../../assets/stil.css?v=2"><link rel="stylesheet" href="../../assets/lab.css?v=2"></head>
<body><noscript>Laboratorul necesită JavaScript.</noscript><script src="app.js?v=${Date.now().toString(36)}"></script></body></html>
`);
    console.log('ok', k, l.id);
  }
}

// ---------- pagina clasei (module → lucrări), ca pagina unei discipline din portalul AR ----------
const tema = `<script>(function(){try{var t=JSON.parse(localStorage.getItem('lvm-tema')||'"auto"');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()</script>`;
const head = (title, rel) => `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="${rel}assets/icon.svg"><link rel="stylesheet" href="${rel}assets/stil.css?v=2"><link rel="stylesheet" href="${rel}assets/lab.css?v=2">${tema}</head><body>`;
// meniul derulant cu modulele (și lucrările fiecărui modul)
const meniuModule = (rel) => `<details class="meniu-module"><summary class="buton">Modulele clasei a IX-a E ▾</summary><div class="meniu-panou">${Object.values(PORTAL.discipline).map((d) => `<details class="meniu-mod"><summary><span class="mod">${esc(d.scurt)}</span>${esc(d.nume.replace(/^Modulul [IV]+ – /, ''))}<small>${d.lucrari.length} lucrări</small></summary><a class="meniu-tot" href="${rel}${CLS}/#${d.dosar}">Toate lucrările modulului →</a>${d.lucrari.map((l, i) => ready(l.id) ? `<a href="${rel}${CLS}/${l.id}/"><span class="nr">${i + 1}</span><span class="data">${ro(l.data)}</span> ${esc(l.t)}</a>` : `<span class="indisp"><span class="nr">${i + 1}</span><span class="data">${ro(l.data)}</span> ${esc(l.t)}</span>`).join('')}</details>`).join('')}</div></details>`;
const antet = (rel, titlu, sub, inapoi) => `<header class="antet"><div class="antet-text"><div class="marca"><img src="${rel}assets/icon.svg" alt="" width="18" height="18">Mecanică · Laboratoare virtuale <span>· ${esc(PORTAL.an)}</span></div><p class="supratitlu">${esc(PORTAL.univ)} · ${esc(PORTAL.facultate)}</p><h1>${titlu}</h1><p>${sub}</p></div><div class="antet-butoane">${meniuModule(rel)}${inapoi ? `<a class="buton" href="${inapoi}">← Toate clasele</a>` : ''}</div></header>`;
const filtruModule = `<script>(function(){var s=[].slice.call(document.querySelectorAll('.modsec'));var bar=document.getElementById('filtru');function ap(){var h=location.hash.slice(1);var ok=s.some(function(x){return x.id===h});s.forEach(function(x){x.hidden=ok&&x.id!==h});bar.hidden=!ok;document.querySelectorAll('.meniu-module').forEach(function(d){d.open=false})}window.addEventListener('hashchange',ap);ap();document.addEventListener('click',function(e){document.querySelectorAll('.meniu-module[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})});})();</script>`;
const ZILE = ['DUMINICĂ', 'LUNI', 'MARȚI', 'MIERCURI', 'JOI', 'VINERI', 'SÂMBĂTĂ'];
const ziua = (iso) => ZILE[new Date(iso + 'T12:00:00').getDay()];
// un modul = bară albastră derulantă; la click se desfășoară direct cardurile lucrărilor (fără împărțire pe semestre)
const blocModul = (k, d, rel) => {
  const gata = d.lucrari.filter((l) => ready(l.id)).length;
  const card = (l, i) => {
    const sus = `${esc(d.scurt)} · LUCRAREA ${i + 1} · ${ziua(l.data)}, ${ro(l.data).replace(/^[a-zăâîșț]+, /i, '')}`;
    return ready(l.id)
      ? `<a class="disc-card" data-data="${l.data}" href="${rel}${l.id}/"><span class="tip">${sus}</span><h3>${esc(l.t)}</h3><span class="meta">laborator virtual 3D · date individuale · referat</span><div class="progres"><i style="width:100%"></i></div></a>`
      : `<div class="disc-card gol" data-data="${l.data}"><span class="tip">${sus}</span><h3>${esc(l.t)}</h3><span class="meta">laboratorul virtual este în lucru</span><div class="progres"><i style="width:0"></i></div></div>`;
  };
  return `<details class="an-studiu modsec" id="${d.dosar}"><summary><span class="sageata"></span>${esc(d.scurt)} · ${esc(d.nume.replace(/^Modulul [IV]+ – /, ''))}<small>${d.lucrari.length} lucrări · ${gata} disponibile</small></summary><div class="an-semestre"><div class="grila-discipline">${d.lucrari.map((l, i) => card(l, i)).join('')}</div></div></details>`;
};
const sectiuni = Object.entries(PORTAL.discipline).map(([k, d]) => blocModul(k, d, '')).join('');
// deschide modulul din adresă (#m2) sau, implicit, modulul și semestrul cu următoarea lucrare
// pagina de start: clasele ca bare albastre; în interior modulele (derulante) cu cardurile lucrărilor
const radacina = `<details class="an-studiu" open><summary><span class="sageata"></span>Clasa ${esc(PORTAL.clasa)}<small>${Object.values(PORTAL.discipline).reduce((s, d) => s + d.lucrari.length, 0)} lucrări virtuale · ${esc(PORTAL.calificare)}</small></summary><div class="an-semestre">${Object.values(PORTAL.discipline).map((d) => {
  const gata = d.lucrari.filter((l) => ready(l.id)).length;
  return `<details class="semestru modsec" id="${d.dosar}"><summary><span class="sageata"></span>${esc(d.scurt)} · ${esc(d.nume.replace(/^Modulul [IV]+ – /, ''))}<small>${d.lucrari.length} lucrări · ${gata} disponibile</small></summary><div class="grila-discipline">${d.lucrari.map((l, i) => { const sus = `Lucrarea ${i + 1} · ${ziua(l.data)}, ${ro(l.data).replace(/^[a-zăâîșț]+, /i, '')}`; return ready(l.id) ? `<a class="disc-card" data-data="${l.data}" href="${CLS}/${l.id}/"><span class="tip">${sus}</span><h3>${esc(l.t)}</h3><span class="meta">laborator virtual 3D · date individuale · referat</span><div class="progres"><i style="width:100%"></i></div></a>` : `<div class="disc-card gol" data-data="${l.data}"><span class="tip">${sus}</span><h3>${esc(l.t)}</h3><span class="meta">laboratorul virtual este în lucru</span><div class="progres"><i style="width:0"></i></div></div>`; }).join('')}</div></details>`;
}).join('')}<p class="nota" style="margin:.4rem .2rem 0"><a href="${CLS}/">Pagina clasei a IX-a E →</a></p></div></details><details class="an-studiu"><summary><span class="sageata"></span>Clasa a X-a<small>în pregătire</small></summary><div class="an-semestre"><p class="semestru-gol">Laboratoarele virtuale pentru clasa a X-a vor fi adăugate pe parcurs.</p></div></details>`;
const deschideModul = `<script>(function(){var h=location.hash.slice(1),azi=new Date().toISOString().slice(0,10);function deschide(id){var m=document.getElementById(id);if(!m)return false;m.open=true;var c=[].slice.call(m.querySelectorAll('[data-data]')).filter(function(x){return x.dataset.data>=azi})[0];var s=c?c.closest('.semestru'):m.querySelector('.semestru');if(s)s.open=true;return true}if(!deschide(h)){var c=[].slice.call(document.querySelectorAll('.modsec [data-data]')).filter(function(x){return x.dataset.data>=azi}).sort(function(a,b){return a.dataset.data<b.dataset.data?-1:1})[0];if(c)deschide(c.closest('.modsec').id)}else{document.getElementById(h).scrollIntoView()}window.addEventListener('hashchange',function(){if(deschide(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView()});document.addEventListener('click',function(e){document.querySelectorAll('.meniu-module[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})})})();</script>`;
const cum = `<section class="card" style="margin-top:1.6rem"><h2>Cum se lucrează</h2><ol>
<li>Deschide lucrarea zilei; în laborator introdu numele, e-mailul din Classroom, clasa și <b>codul de sesiune</b> afișat de profesor – prezența se înregistrează automat.</li>
<li>Rezolvă pașii din laboratorul 3D: fiecare elev are date proprii, iar fiecare pas se verifică pe loc (cel mult 3 încercări, cu punctaj parțial; se păstrează cea mai bună încercare).</li>
<li>Completează referatul (întrebările individuale și concluziile se scriu de la tastatură) și trimite-l: se creează un document Google pe care îl predai în Classroom cu butonul „Share to Classroom”.</li></ol>
<p class="nota">Fără cod de sesiune, laboratoarele rulează în mod demonstrativ (pentru pregătire și recapitulare).</p></section>`;
fs.mkdirSync(path.join(OUT, CLS), { recursive: true });
fs.writeFileSync(path.join(OUT, CLS, 'index.html'), head(`Clasa ${PORTAL.clasa} – laboratoare virtuale`, '../') + antet('../', `Clasa ${esc(PORTAL.clasa)} – laboratoare virtuale`, `${esc(PORTAL.calificare)} · laborator tehnologic și pregătire pentru instruirea practică · ${esc(PORTAL.cadru)}`, '../') + `<main class="pagina">${sectiuni}${cum}</main>${deschideModul}<footer class="subsol"><p>${esc(PORTAL.cadru)} · ${esc(PORTAL.univ)}, ${PORTAL.an}</p></footer></body></html>\n`);
fs.writeFileSync(path.join(OUT, 'index.html'), head('Laboratoare virtuale de mecanică', '') + antet('', 'Laboratoare virtuale de mecanică', `Scule, dispozitive și instrumente de măsură la dimensiuni reale · ${esc(PORTAL.cadru)}`) + `<main class="pagina">${radacina}</main>${deschideModul}<footer class="subsol"><p>${esc(PORTAL.cadru)} · ${esc(PORTAL.univ)}, ${PORTAL.an}</p></footer></body></html>\n`);

// ---------- scriptul Apps Script (o foaie de calcul pe modul) ----------
fs.mkdirSync(path.join(OUT, 'server'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'server', 'Code.gs'), `/* GENERAT AUTOMAT din src/core/portal.js + server/nucleu.gs (node build.mjs) – nu editați aici */\nconst PORTAL = ${JSON.stringify(PORTAL, null, 2)};\n\n` + fs.readFileSync('server/nucleu.gs', 'utf8'));
console.log('portal + server ok');

// ---------- secțiunea „Laboratoare virtuale” de pe ltedeleanu.ro (WordPress) ----------
// catalog.json (citit de pagină la fiecare vizită) + wp/lv-portal.js (scriptul inclus în pagina WordPress)
{
  const { SCOALA } = await import('./src/core/scoala.js');
  const NUME = { 9: 'Clasa a IX-a', 10: 'Clasa a X-a', 11: 'Clasa a XI-a', 12: 'Clasa a XII-a' };
  const disciplinePortal = () => Object.values(PORTAL.discipline).map((d) => ({
    id: d.dosar, scurt: d.scurt, nume: d.nume.replace(/^Modulul [IV]+ – /, ''), tip: d.tip,
    lucrari: d.lucrari.map((l) => ({ t: l.t, data: l.data, disponibil: ready(l.id), url: ready(l.id) ? `${SCOALA.baza}${CLS}/${l.id}/` : '' })),
  }));
  const catalog = {
    titlu: SCOALA.titlu, liceu: SCOALA.liceu, an: SCOALA.an, generat: new Date().toISOString(), grupuri: SCOALA.grupuri,
    specializari: SCOALA.specializari.map((s) => ({
      id: s.id, grup: s.grup, nume: s.nume, detaliu: s.detaliu, icon: s.icon,
      clase: s.clase.map((c) => ({ id: c, nume: NUME[c], discipline: s.din && s.din[c] === 'portal' ? disciplinePortal() : [] })),
    })),
  };
  fs.writeFileSync(path.join(OUT, 'catalog.json'), JSON.stringify(catalog, null, 1));
  const css = fs.readFileSync('src/wp/lv-portal.css', 'utf8').trim();
  const js = fs.readFileSync('src/wp/lv-portal.js', 'utf8')
    .replace("'__BAZA__'", JSON.stringify(SCOALA.baza)).replace('__CATALOG__', () => JSON.stringify(catalog)).replace('__CSS__', () => JSON.stringify(css));
  fs.mkdirSync(path.join(OUT, 'wp'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'wp', 'lv-portal.js'), js);
  // previzualizare: pagina așa cum va arăta în WordPress
  fs.writeFileSync(path.join(OUT, 'wp', 'index.html'), `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laboratoare virtuale – previzualizare pagină ltedeleanu.ro</title><style>body{margin:0;font-family:Poppins,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fff}.bara{border-bottom:1px solid #e5e7eb;padding:18px 24px;color:#444;font-size:15px;display:flex;gap:28px;flex-wrap:wrap;justify-content:center}.bara b{color:#1d3d78}main{padding:28px 20px}</style></head><body><div class="bara"><span>Acasa</span><span>Despre noi</span><span>Profesori &amp; Elevi</span><span>Examene &amp; Atestate</span><span>Activități</span><span>Proiecte europene</span><b>Laboratoare virtuale</b><span>Contact</span></div><main><div id="lv-portal"></div></main><script src="lv-portal.js"></script></body></html>`);
  console.log('wordpress ok');
}
