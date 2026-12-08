=== Laboratoare virtuale ===
Contributors: beldugan
Tags: educatie, laboratoare, scoala
Requires at least: 5.8
Tested up to: 6.7
Requires PHP: 7.2
Stable tag: 1.0.1
License: MIT

Secțiunea „Laboratoare virtuale” a Liceului Tehnologic „Lazăr Edeleanu” Năvodari.

== Description ==

Navigator pe patru niveluri: specializare → clasă → disciplină → lucrări de laborator 3D.
La activare, plugin-ul creează pagina „Laboratoare virtuale” (adresa /laboratoare-virtuale/) și o adaugă
în meniul principal, înainte de „Contact”. Navigatorul poate fi pus și în altă pagină cu scurtcodul
[laboratoare_virtuale] (blocul „Scurtcod”).

Lista laboratoarelor se citește de la https://beldugan.github.io/laboratoare-virtuale-mecanica/catalog.json,
deci laboratoarele noi apar automat, fără actualizarea plugin-ului. Pagina nu setează cookie-uri și nu
colectează date.

== Installation ==

1. Panou WordPress → Modul (Plugin-uri) → Adaugă un modul nou → Încarcă modul → alegeți fișierul .zip → Instalează acum.
2. Activează modulul. Pagina „Laboratoare virtuale” și elementul din meniu se creează automat.
3. Dacă elementul nu apare în meniu în poziția dorită: Aspect → Meniuri, trageți-l între „Proiecte europene” și „Contact”.

== Changelog ==

= 1.0.1 =
* Lista lucrărilor afișează doar numele (fără date și coduri de lucrare).

= 1.0.0 =
* Prima versiune.
