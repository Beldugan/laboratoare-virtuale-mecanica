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
    await esbuild.build({ entryPoints: [`src/labs/${l.id}.js`], bundle: true, minify: true, format: 'iife', outfile: path.join(dir, 'app.js'), logLevel: 'warning', legalComments: 'none' });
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
const meniuModule = (rel) => `<details class="meniu-module"><summary class="buton">Modulele clasei a IX-a E ▾</summary><div class="meniu-panou">${Object.values(PORTAL.discipline).map((d) => `<details class="meniu-mod"><summary><span class="mod">${esc(d.scurt)}</span>${esc(d.nume.replace(/^Modulul [IV]+ – /, ''))}<small>${d.lucrari.length} lucrări</small></summary><a class="meniu-tot" href="${rel}${CLS}/#${d.dosar}">Toate lucrările modulului →</a>${d.lucrari.map((l, i) => ready(l.id) ? `<a href="${rel}${CLS}/${l.id}/"><span class="nr">${i + 1}</span><span class="data">${ro(l.data)}</span> ${esc(l.t)}</a>` : `<span class="indisp"><span class="nr">${i + 1}</span><span class="data">${ro(l.data)}</span> ${esc(l.t)}</span>`).join('')}</details>`).join('')}<a class="meniu-tot" href="${rel}${CLS}/#m4"><span class="mod">M IV</span> Asamblări mecanice – fără laborator tehnologic</a></div></details>`;
const antet = (rel, titlu, sub, inapoi) => `<header class="antet"><div class="antet-text"><div class="marca"><img src="${rel}assets/icon.svg" alt="" width="18" height="18">Mecanică · Laboratoare virtuale <span>· ${esc(PORTAL.an)}</span></div><p class="supratitlu">${esc(PORTAL.univ)} · ${esc(PORTAL.facultate)}</p><h1>${titlu}</h1><p>${sub}</p></div><div class="antet-butoane">${meniuModule(rel)}${inapoi ? `<a class="buton" href="${inapoi}">← Toate clasele</a>` : ''}</div></header>`;
const filtruModule = `<script>(function(){var s=[].slice.call(document.querySelectorAll('.modsec'));var bar=document.getElementById('filtru');function ap(){var h=location.hash.slice(1);var ok=s.some(function(x){return x.id===h});s.forEach(function(x){x.hidden=ok&&x.id!==h});bar.hidden=!ok;document.querySelectorAll('.meniu-module').forEach(function(d){d.open=false})}window.addEventListener('hashchange',ap);ap();document.addEventListener('click',function(e){document.querySelectorAll('.meniu-module[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})});})();</script>`;
const sectiuni = Object.entries(PORTAL.discipline).map(([k, d]) => {
  const items = d.lucrari.map((l, i) => ready(l.id)
    ? `<a class="lucrare" href="${l.id}/"><span class="nr">${i + 1}</span><span><span class="data">${ro(l.data)}</span><span class="titlu">${esc(l.t)}</span><br><span class="desc">laborator virtual 3D · date individuale · referat</span></span><span class="insigna gata">disponibilă</span></a>`
    : `<div class="lucrare"><span class="nr">${i + 1}</span><span><span class="data">${ro(l.data)}</span><span class="titlu">${esc(l.t)}</span><br><span class="desc">laboratorul virtual este în lucru</span></span><span class="insigna lucru">în pregătire</span></div>`).join('');
  const gata = d.lucrari.filter((l) => ready(l.id)).length;
  return `<section class="modsec" id="${d.dosar}"><h2><span class="mod">${esc(d.scurt)}</span>${esc(d.nume.replace(/^Modulul [IV]+ – /, ''))}<small>${d.lucrari.length} lucrări · ${gata} disponibile</small></h2><div class="lista-lucrari">${items}</div></section>`;
}).join('') + `<section class="modsec" id="m4"><h2><span class="mod">M IV</span>Asamblări mecanice<small>fără laborator tehnologic</small></h2><p class="nota">Modulul IV nu are ore de laborator tehnologic în planul de învățământ (doar teorie și instruire practică).</p></section>`;
const cum = `<section class="card" style="margin-top:1.6rem"><h2>Cum se lucrează</h2><ol>
<li>Deschide lucrarea zilei; în laborator introdu numele, e-mailul din Classroom, clasa și <b>codul de sesiune</b> afișat de profesor – prezența se înregistrează automat.</li>
<li>Rezolvă pașii din laboratorul 3D: fiecare elev are date proprii, iar fiecare pas se verifică pe loc (3 încercări).</li>
<li>Completează referatul (întrebările individuale și concluziile se scriu de la tastatură) și trimite-l: se creează un document Google pe care îl predai în Classroom cu butonul „Share to Classroom”.</li></ol>
<p class="nota">Fără cod de sesiune, laboratoarele rulează în mod demonstrativ (pentru pregătire și recapitulare).</p></section>`;
fs.mkdirSync(path.join(OUT, CLS), { recursive: true });
fs.writeFileSync(path.join(OUT, CLS, 'index.html'), head(`Clasa ${PORTAL.clasa} – laboratoare virtuale`, '../') + antet('../', `Clasa ${esc(PORTAL.clasa)} – laboratoare virtuale`, `${esc(PORTAL.calificare)} · laborator tehnologic · ${esc(PORTAL.cadru)}`, '../') + `<main class="pagina"><p id="filtru" class="nota" hidden>Se afișează un singur modul · <a href="#">arată toate modulele</a></p>${sectiuni}${cum}</main>${filtruModule}<footer class="subsol"><p>${esc(PORTAL.cadru)} · ${esc(PORTAL.univ)}, ${PORTAL.an}</p></footer></body></html>\n`);
fs.writeFileSync(path.join(OUT, 'index.html'), head('Laboratoare virtuale de mecanică', '') + antet('', 'Laboratoare virtuale de mecanică', `Scule, dispozitive și instrumente de măsură la dimensiuni reale · ${esc(PORTAL.cadru)}`) + `<main class="pagina"><div class="grila-discipline">
<a class="disc-card" href="${CLS}/"><span class="tip">Laborator tehnologic · ${esc(PORTAL.calificare)}</span><h3>Clasa ${esc(PORTAL.clasa)}</h3><span class="meta">${Object.values(PORTAL.discipline).reduce((s, d) => s + d.lucrari.length, 0)} lucrări virtuale · modulele I, II, III</span></a>
<div class="disc-card"><span class="tip">în pregătire</span><h3>Clasa a X-a</h3><span class="meta">laboratoarele virtuale vor fi adăugate pe parcurs</span></div>
</div></main><script>document.addEventListener('click',function(e){document.querySelectorAll('.meniu-module[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})});</script><footer class="subsol"><p>${esc(PORTAL.cadru)} · ${esc(PORTAL.univ)}, ${PORTAL.an}</p></footer></body></html>\n`);

// ---------- scriptul Apps Script (o foaie de calcul pe modul) ----------
fs.mkdirSync(path.join(OUT, 'server'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'server', 'Code.gs'), `/* GENERAT AUTOMAT din src/core/portal.js + server/nucleu.gs (node build.mjs) – nu editați aici */\nconst PORTAL = ${JSON.stringify(PORTAL, null, 2)};\n\n` + fs.readFileSync('server/nucleu.gs', 'utf8'));
console.log('portal + server ok');
