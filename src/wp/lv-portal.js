/* Laboratoare virtuale – secțiunea de pe ltedeleanu.ro
   Navigare: specializare → clasă → disciplină (derulantă) → lucrări.
   Se încarcă pe pagina WordPress cu:
     <div id="lv-portal"></div>
     <script src="https://beldugan.github.io/laboratoare-virtuale-mecanica/wp/lv-portal.js" defer></script>
   Datele vin din catalog.json (actualizat automat la fiecare laborator nou); dacă nu se poate citi,
   se folosește copia inclusă mai jos. Fișier generat de build.mjs din src/wp/lv-portal.js. */
(function () {
  'use strict';
  var BAZA = '__BAZA__';
  var DATE = __CATALOG__;
  var CSS = __CSS__;

  var ICON = {
    carte: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    roata: '<circle cx="12" cy="12" r="3.2"/><path d="M12 1.8v3M12 19.2v3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M1.8 12h3M19.2 12h3M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/><circle cx="12" cy="12" r="7.2"/>',
    fulger: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    balon: '<path d="M9 2h6M10 2v6.5L4.6 18.2A2.5 2.5 0 0 0 6.8 22h10.4a2.5 2.5 0 0 0 2.2-3.8L14 8.5V2"/><path d="M7.5 15h9"/>',
    glob: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    cheie: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6l-3 3-2.6-.4-.4-2.6z"/>',
    priza: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
    flacara: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-1-7-3 3-5 7-5 13a7 7 0 0 0 7 7z"/>',
    cheita: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2M17 6l3 3M14 9l2 2"/>',
    sageata: '<path d="m9 6 6 6-6 6"/>',
    inapoi: '<path d="m15 18-6-6 6-6"/>',
    extern: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    cub: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'
  };
  var ROMAN = { 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII' };
  var LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  var ZILE = ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă'];

  function ico(n, c) { return '<svg class="' + (c || 'lv-i') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || ICON.cub) + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function zi(iso) { var d = new Date(iso + 'T12:00:00'); return ZILE[d.getDay()] + ', ' + d.getDate() + ' ' + LUNI[d.getMonth()] + ' ' + d.getFullYear(); }
  function azi() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function plural(n, unu, mai) { return n === 1 ? '1 ' + unu : n + ' ' + mai; }
  function nrLucrari(cls) { var n = 0; (cls.discipline || []).forEach(function (d) { n += d.lucrari.length; }); return n; }
  function nrSpec(s) { var n = 0; s.clase.forEach(function (c) { n += nrLucrari(c); }); return n; }
  function gaseste(lista, id) { for (var i = 0; i < lista.length; i++) if (String(lista[i].id) === String(id)) return lista[i]; return null; }

  // ---------- rute: #lv/<specializare>/<clasa>/<disciplina> ----------
  function ruta() { var h = decodeURIComponent(location.hash || ''); return h.indexOf('#lv') === 0 ? h.slice(3).split('/').filter(Boolean) : []; }
  function link(p) { return '#lv' + (p.length ? '/' + p.join('/') : ''); }

  var root, primaRandare = true;

  function firimituri(p, s, c) {
    var h = '<nav class="lv-fir" aria-label="Navigare"><a href="' + link([]) + '">Laboratoare virtuale</a>';
    if (s) h += '<span>›</span>' + (c ? '<a href="' + link([s.id]) + '">' + esc(s.nume) + '</a>' : '<b>' + esc(s.nume) + '</b>');
    if (c) h += '<span>›</span><b>' + esc(c.nume) + '</b>';
    return h + '</nav>';
  }
  function butonInapoi(p) { return p.length ? '<a class="lv-inapoi" href="' + link(p.slice(0, -1)) + '">' + ico('inapoi') + 'Înapoi</a>' : ''; }

  function vAcasa() {
    var h = '<header class="lv-cap"><p class="lv-supra">' + esc(DATE.liceu) + ' · ' + esc(DATE.an) + '</p><h2>Laboratoare virtuale</h2>' +
      '<p class="lv-lead">Lucrări de laborator în 3D, cu scule, aparate și instrumente modelate la dimensiuni reale. Alege specializarea, apoi clasa și disciplina.</p></header>';
    DATE.grupuri.forEach(function (g) {
      var sp = DATE.specializari.filter(function (s) { return s.grup === g.id; });
      if (!sp.length) return;
      h += '<section class="lv-grup"><h3>' + esc(g.nume) + '</h3><div class="lv-grila">';
      sp.forEach(function (s) {
        var n = nrSpec(s);
        h += '<a class="lv-spec' + (n ? '' : ' lv-gol') + '" href="' + link([s.id]) + '">' + ico(s.icon, 'lv-mare') +
          '<span class="lv-spec-t">' + esc(s.nume) + '</span><span class="lv-spec-d">' + esc(s.detaliu) + '</span>' +
          '<span class="lv-eticheta">' + (n ? plural(n, 'lucrare', 'lucrări') : 'în pregătire') + '</span></a>';
      });
      h += '</div></section>';
    });
    return h;
  }

  function vSpecializare(p, s) {
    var h = firimituri(p, s) + '<header class="lv-cap lv-cap-mic">' + ico(s.icon, 'lv-mare') + '<div><h2>' + esc(s.nume) + '</h2><p class="lv-lead">' + esc(s.detaliu) + '</p></div></header><div class="lv-grila lv-clase">';
    s.clase.forEach(function (c) {
      var n = nrLucrari(c), nd = (c.discipline || []).length;
      h += '<a class="lv-clasa' + (n ? '' : ' lv-gol') + '" href="' + link([s.id, c.id]) + '"><span class="lv-roman">' + ROMAN[c.id] + '</span>' +
        '<span class="lv-spec-t">' + esc(c.nume) + '</span><span class="lv-eticheta">' + (n ? plural(nd, 'disciplină', 'discipline') + ' · ' + plural(n, 'lucrare', 'lucrări') : 'în pregătire') + '</span></a>';
    });
    return h + '</div>' + butonInapoi(p);
  }

  function vClasa(p, s, c, deschis) {
    var h = firimituri(p, s, c) + '<header class="lv-cap lv-cap-mic"><span class="lv-roman lv-roman-mare">' + ROMAN[c.id] + '</span><div><h2>' + esc(c.nume) + ' · ' + esc(s.nume) + '</h2><p class="lv-lead">' + esc(c.detaliu || s.detaliu) + '</p></div></header>';
    if (!c.discipline || !c.discipline.length) {
      return h + '<div class="lv-pregatire">' + ico('cub', 'lv-mare') + '<p><b>Laboratoarele virtuale pentru această clasă sunt în pregătire.</b><br>Vor apărea aici pe măsură ce sunt publicate.</p></div>' + butonInapoi(p);
    }
    var a = azi(), urm = null;
    c.discipline.forEach(function (d) { d.lucrari.forEach(function (l) { if (l.disponibil && l.data >= a && (!urm || l.data < urm.data)) urm = l; }); });
    h += '<p class="lv-indic">Apasă pe o disciplină pentru a vedea lucrările de laborator.</p><div class="lv-discipline">';
    c.discipline.forEach(function (d) {
      var gata = d.lucrari.filter(function (l) { return l.disponibil; }).length;
      h += '<details class="lv-disc" id="lv-' + esc(d.id) + '"' + (deschis === d.id ? ' open' : '') + '><summary>' + ico('sageata', 'lv-sag') +
        '<span class="lv-cod">' + esc(d.scurt) + '</span><span class="lv-disc-t">' + esc(d.nume) + '<small>' + esc(d.tip || '') + '</small></span>' +
        '<span class="lv-eticheta">' + plural(d.lucrari.length, 'lucrare', 'lucrări') + (gata < d.lucrari.length ? ' · ' + gata + ' disponibile' : '') + '</span></summary><ol class="lv-lucrari">';
      d.lucrari.forEach(function (l, i) {
        var e = urm === l;
        h += '<li>' + (l.disponibil
          ? '<a class="lv-lucrare' + (e ? ' lv-urm' : '') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">'
          : '<div class="lv-lucrare lv-gol">') +
          '<span class="lv-nr">' + (i + 1) + '</span><span class="lv-luc-t"><small>' + (l.data ? zi(l.data) : '') + (e ? ' <em>următoarea</em>' : '') + '</small>' + esc(l.t) + '</span>' +
          (l.disponibil ? '<span class="lv-deschide">Deschide ' + ico('extern') + '</span></a>' : '<span class="lv-deschide">în lucru</span></div>') + '</li>';
      });
      h += '</ol></details>';
    });
    return h + '</div><p class="lv-nota">Laboratorul se deschide într-o filă nouă. La oră, introdu codul de sesiune afișat de profesor; fără cod, laboratorul rulează în mod demonstrativ.</p>' + butonInapoi(p);
  }

  function randeaza() {
    var p = ruta(), s = p[0] && gaseste(DATE.specializari, p[0]), c = s && p[1] && gaseste(s.clase, p[1]), h;
    if (c) h = vClasa(p, s, c, p[2]);
    else if (s) h = vSpecializare(p, s);
    else h = vAcasa();
    root.innerHTML = '<div class="lv-in">' + h + '</div>';
    if (c && p[2]) { var d = document.getElementById('lv-' + p[2]); if (d) d.scrollIntoView({ block: 'start' }); }
    else if (!primaRandare && p.length) root.scrollIntoView({ block: 'start' });
    primaRandare = false;
  }

  function porneste() {
    root = document.getElementById('lv-portal');
    if (!root) return;
    if (!document.getElementById('lv-portal-css')) { var st = document.createElement('style'); st.id = 'lv-portal-css'; st.textContent = CSS; document.head.appendChild(st); }
    // deschiderea unei discipline actualizează adresa (se poate trimite elevilor linkul direct)
    root.addEventListener('toggle', function (e) {
      var d = e.target; if (!d.classList || !d.classList.contains('lv-disc') || !d.open) return;
      var p = ruta(); if (p.length >= 2 && history.replaceState) history.replaceState(null, '', link([p[0], p[1], d.id.slice(3)]));
    }, true);
    window.addEventListener('hashchange', randeaza);
    randeaza();
    var src = root.getAttribute('data-catalog') || (BAZA + 'catalog.json');
    if (window.fetch) fetch(src + '?v=' + Math.floor(Date.now() / 36e5), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.specializari) { DATE = d; randeaza(); } }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', porneste); else porneste();
})();
