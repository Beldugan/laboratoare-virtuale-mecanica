# Laboratoare virtuale de mecanică

Laboratoare virtuale 3D pentru Catedra de Mecanică a Liceului Tehnologic „Lazăr Edeleanu” Năvodari.
Sculele, dispozitivele și instrumentele de măsură sunt modelate la dimensiuni reale, cu materiale
fizice (oțel strunjit, rectificat, laminat cu țunder, fontă șăbuită) și luminate cu panorama HDR a unui
atelier real. Scalele șublerului, micrometrului și riglelor sunt trasate la scară, deci citirea din 3D
este cea reală.

**Site:** https://beldugan.github.io/laboratoare-virtuale-mecanica/

## Clasa a IX-a E (2026–2027)

### M I – Bazele desenului tehnic
- 13.01.2027 · LL14 + LL15 – Simboluri de cotare, metode de dispunere a cotelor și greșeli de cotare

### M II – Lăcătușărie generală
- 07.12.2026 · S13 – Placa-reper: citirea desenului, bazele și fișa de trasare (cu trasare virtuală)
- 11.01.2027 · S16 – Fierăstrăul de mână: alegerea pânzei și lungimile de debitare pentru clemă

### M III – Organe de mașini
- 09.12.2026 · S13 – Arborele standului: părțile componente, măsurarea, clasificarea arborilor
- 16.12.2026 · S14 – Arborele standului: materialul, semifabricatul și itinerarul tehnologic

### M IV – Asamblări mecanice
- fără laborator tehnologic în planul de învățământ (doar T + IP)

Laboratoarele virtuale alternează cu cele fizice: în laboratorul virtual elevul pregătește, calculează,
citește desene și instrumente; în laborator/atelier execută piesa (vezi „De lucrat pe hârtie / în atelier”
din fișa fiecărui laborator).

## Cum funcționează pentru elev

1. Deschide linkul laboratorului și introduce **codul de elev** (de ex. `9E-07`). Codul nu conține numele.
2. Fiecare cod primește **alte date** (dimensiuni, cote, exerciții), așa că rezultatele nu se pot copia.
3. Fiecare pas se verifică pe loc: 3 încercări (100% / 70% / 40% din punctaj), apoi se arată rezolvarea.
4. La final: **fișa de laborator** cu punctajul și nota orientativă — se tipărește / salvează PDF sau se descarcă (.json).
5. Progresul se păstrează în browser (se poate continua mai târziu pe același calculator).

Opțional: în `src/core/config.js`, `SUBMIT_URL` poate primi adresa unui Google Apps Script (Web App);
atunci apare butonul „Trimite profesorului”.

## Pentru profesor / dezvoltare

```
npm install
npm run build        # construiește clasa-9/<laborator>/app.js și paginile de catalog
```

- `src/core/` – scena 3D (Stage), materiale și texturi procedurale, geometrie (CSG), platforma de pași (ui.js), desen tehnic SVG.
- `src/models/` – scule și instrumente: trasare (placă, ac, punctator, ciocan, compas, trasator paralel, echer, riglă), măsurare (șubler, micrometre), arbori, fierăstrău și pânze, semifabricate, prisme, menghină.
- `src/labs/` – câte un fișier pe laborator + `catalog.json` (lista laboratoarelor).

Pentru o clasă nouă (de ex. a X-a): adaugă laboratoarele în `src/labs/`, trece-le în `catalog.json` cu
`"class": "clasa-10"` și adaugă clasa în `CLASSES` din `build.mjs`.

## Licențe și resurse

- Cod: MIT.
- [three.js](https://threejs.org) (MIT), [three-bvh-csg](https://github.com/gkjohnson/three-bvh-csg) (MIT).
- Panorama HDR „workshop” – [Poly Haven](https://polyhaven.com), CC0, prin `@pmndrs/assets`.
- Toate modelele 3D sunt generate procedural în cod (fără fișiere preluate).
