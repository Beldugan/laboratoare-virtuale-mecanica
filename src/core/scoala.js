// Structura secțiunii „Laboratoare virtuale” de pe ltedeleanu.ro:
// specializare → clasă → disciplină → lucrări. Disciplinele cu laboratoare se completează din `portal.js`
// (cheia `din` = clasa din portal), restul specializărilor/claselor apar „în pregătire”.
// Se generează automat: catalog.json + wordpress/laboratoare-virtuale.html (node build.mjs).
export const SCOALA = {
  titlu: 'Laboratoare virtuale',
  liceu: 'Liceul Tehnologic „Lazăr Edeleanu” Năvodari',
  an: '2026-2027',
  baza: 'https://beldugan.github.io/laboratoare-virtuale-mecanica/',
  grupuri: [
    { id: 'teoretic', nume: 'Filiera teoretică' },
    { id: 'tehnologic', nume: 'Filiera tehnologică' },
    { id: 'profesional', nume: 'Învățământ profesional și dual' },
  ],
  specializari: [
    { id: 'uman', grup: 'teoretic', nume: 'Uman', detaliu: 'Profil umanist · specializarea Filologie', icon: 'carte', clase: [9, 10, 11, 12] },
    { id: 'real', grup: 'teoretic', nume: 'Real', detaliu: 'Profil real · specializarea Științe ale naturii', icon: 'atom', clase: [9, 10, 11, 12] },
    { id: 'mecanica', grup: 'tehnologic', nume: 'Mecanică', detaliu: 'Profil tehnic · Tehnician mecanic pentru întreținere și reparații', icon: 'roata', clase: [9, 10, 11, 12], din: { 9: 'portal' } },
    { id: 'electric', grup: 'tehnologic', nume: 'Electric', detaliu: 'Profil tehnic · Tehnician în instalații electrice', icon: 'fulger', clase: [9, 10, 11, 12] },
    { id: 'chimie', grup: 'tehnologic', nume: 'Chimie industrială', detaliu: 'Profil resurse naturale · Tehnician chimist de laborator', icon: 'balon', clase: [9, 10, 11, 12] },
    { id: 'turism', grup: 'tehnologic', nume: 'Turism', detaliu: 'Profil servicii · Tehnician în turism', icon: 'glob', clase: [9, 10, 11, 12] },
    { id: 'mecanic-utilaje', grup: 'profesional', nume: 'Mecanic utilaje și instalații în industrie', detaliu: 'Învățământ dual · domeniul Mecanică', icon: 'cheie', clase: [9, 10, 11] },
    { id: 'electrician', grup: 'profesional', nume: 'Electrician exploatare joasă tensiune', detaliu: 'Învățământ profesional · domeniul Electric', icon: 'priza', clase: [9, 10, 11] },
    { id: 'sudor', grup: 'profesional', nume: 'Sudor', detaliu: 'Învățământ profesional · domeniul Mecanică', icon: 'flacara', clase: [9, 10, 11] },
    { id: 'hotelier', grup: 'profesional', nume: 'Lucrător hotelier', detaliu: 'Învățământ profesional · domeniul Turism și alimentație', icon: 'cheita', clase: [9, 10, 11] },
  ],
};
