// Construiește fiecare laborator într-un singur fișier app.js (funcționează și offline, fără server)
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
const OUT = process.argv[2] || 'dist';
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
if (path.resolve(OUT) !== path.resolve('.')) fs.copyFileSync('assets/lab.css', path.join(OUT, 'assets', 'lab.css'));
const labs = JSON.parse(fs.readFileSync('src/labs/catalog.json', 'utf8'));
for (const lab of labs.labs) {
  const dir = path.join(OUT, lab.class, lab.id);
  fs.mkdirSync(dir, { recursive: true });
  await esbuild.build({ entryPoints: [`src/labs/${lab.src}`], bundle: true, minify: true, format: 'iife', outfile: path.join(dir, 'app.js'), logLevel: 'warning', legalComments: 'none' });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${lab.title} · Laborator virtual</title>
<link rel="stylesheet" href="../../assets/lab.css"></head>
<body><noscript>Laboratorul are nevoie de JavaScript activat.</noscript><script src="app.js"></script></body></html>
`);
  console.log('ok', lab.class, lab.id);
}

// ---------- pagini de catalog ----------
const MOD = { 'M I': 'Bazele desenului tehnic', 'M II': 'Lăcătușărie generală', 'M III': 'Organe de mașini', 'M IV': 'Asamblări mecanice' };
const CLASSES = { 'clasa-9': { name: 'Clasa a IX-a E', sub: 'Tehnician mecanic pentru întreținere și reparații · 2026–2027' } };
const ro = (d) => new Date(d + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
const page = (title, body, css) => `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="stylesheet" href="${css}"></head><body>${body}</body></html>\n`;
for (const [cls, info] of Object.entries(CLASSES)) {
  const items = labs.labs.filter((l) => l.class === cls).sort((a, b) => a.date.localeCompare(b.date));
  const order = Object.keys(MOD);
  const cards = order.map((m) => {
    const list = items.filter((l) => l.module === m);
    const inner = list.length
      ? list.map((l) => `<a class="lab" href="${l.id}/"><span class="d">${ro(l.date)}</span><b>${l.title}</b></a>`).join('\n')
      : `<div class="empty">${m === 'M IV' ? 'Modulul nu are ore de laborator tehnologic în planul de învățământ (doar teorie și instruire practică).' : 'Laboratoarele virtuale ale acestui modul urmează.'}</div>`;
    return `<section class="modsec"><h2><span class="mod">${m}</span>${MOD[m]} <small>${list.length} ${list.length === 1 ? 'laborator' : 'laboratoare'}</small></h2><div class="grid2">${inner}</div></section>`;
  }).join('\n');
  const body = `<div class="cat"><a href="../" style="color:#e9a77f">← toate clasele</a>
<div class="tag" style="margin-top:14px">Laboratoare virtuale · Catedra de Mecanică · Liceul Tehnologic „Lazăr Edeleanu” Năvodari</div>
<h1>${info.name}</h1><p class="lead">${info.sub}. Laboratoarele virtuale alternează cu cele din atelier: aici pregătești, calculezi, citești desene și instrumente de măsură pe modele 3D la scară reală; în atelier execuți piesa.</p>
<div class="codebox"><span>Codul tău de elev:</span><input id="cod" maxlength="12" placeholder="9E-07"><button class="btn primary" onclick="var v=document.getElementById('cod').value.trim().toUpperCase();if(v){localStorage.setItem('lvm-cod-elev',v);this.textContent='Salvat ✔'}">Salvează</button><span class="small" style="color:#9aa5af">Codul se cere o singură dată pe acest calculator.</span></div>
<script>var c=localStorage.getItem('lvm-cod-elev');if(c)document.getElementById('cod').value=c;</script>
${cards}
<footer>Funcționează în orice browser modern (Chrome, Edge, Firefox), pe calculator, tabletă sau tabla interactivă. Rezultatele se salvează pe calculatorul elevului; fișa de laborator se tipărește sau se salvează ca PDF.</footer></div>`;
  fs.writeFileSync(path.join(OUT, cls, 'index.html'), page(`${info.name} · Laboratoare virtuale de mecanică`, body, '../assets/lab.css'));
}
const rootCards = Object.entries(CLASSES).map(([cls, info]) => `<a class="lab" href="${cls}/"><span class="d">${labs.labs.filter((l) => l.class === cls).length} laboratoare</span><b>${info.name}</b><span>${info.sub}</span></a>`).join('')
  + `<a class="lab soon"><span class="d">în curând</span><b>Clasa a X-a</b><span>Laboratoare virtuale în pregătire</span></a>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page('Laboratoare virtuale de mecanică', `<div class="cat"><div class="tag">Catedra de Mecanică · Liceul Tehnologic „Lazăr Edeleanu” Năvodari</div><h1>Laboratoare virtuale de mecanică</h1><p class="lead">Scule, dispozitive și instrumente de măsură modelate la dimensiuni reale, în lumina unui atelier adevărat. Fiecare elev primește date proprii, iar fiecare pas se verifică pe loc.</p><div class="grid2">${rootCards}</div><footer>prof. ing. Adrian-Mircea Beldugan</footer></div>`, 'assets/lab.css'));
console.log('catalog ok');
