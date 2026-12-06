// Configurarea portalului clasei a IX-a E (după modelul portalului „Autovehicule rutiere”):
// fiecare modul are registrul lui de prezență (o foaie Google + scriptul Apps Script publicat ca aplicație web).
// endpoint = adresa /exec a scriptului; cât timp e gol, laboratoarele modulului rulează în mod demonstrativ.
export const PORTAL = {
  program: 'Laboratoare virtuale de mecanică',
  facultate: 'Catedra de Mecanică',
  univ: 'Liceul Tehnologic „Lazăr Edeleanu” Năvodari',
  cadru: 'prof. ing. Adrian-Mircea Beldugan',
  an: '2026-2027',
  clasa: 'a IX-a E',
  calificare: 'Tehnician mecanic pentru întreținere și reparații',
  domeniuEmail: '',
  referat: { minConcluzii: 150, minDurataMin: 6 },
  discipline: {
    M1: {
      nume: 'Modulul I – Bazele desenului tehnic', scurt: 'M I', an: 'clasa a IX-a E', sem: 1, cod: 'M I', tip: 'Laborator tehnologic', dosar: 'm1',
      indrumar: 'Manualul de lucrări de laborator al Modulului I (2026–2027)',
      endpoint: 'https://script.google.com/macros/s/AKfycbymkDZmm8TW3O77htmFdlnvlU-hSU5EaUOBXV8m0C7Gy8pjFj4jdEK84xiyoTbVbWFQFQ/exec',
      lucrari: [
        { id: 'm1-ll14-15-cotare', data: '2027-01-13', t: 'Simboluri de cotare, metode de dispunere a cotelor și greșeli de cotare (LL14 + LL15)' },
        { id: 'm1-ll17-tolerante', data: '2027-01-27', t: 'Abateri dimensionale și toleranțe. Înscrierea pe desen (LL17)' },
        { id: 'm1-ll18-forma-pozitie', data: '2027-02-03', t: 'Abateri de formă și de poziție. Înscrierea pe desen (LL18)' },
        { id: 'm1-ll22-23-rugozitate', data: '2027-03-31', t: 'Rugozitatea suprafețelor: parametri, simboluri, înscrierea pe desen (LL22 + LL23)' },
        { id: 'm1-ll27-tratament', data: '2027-05-05', t: 'Notarea tratamentului termic pe desen (LL27)' },
        { id: 'm1-ll28-scari', data: '2027-05-19', t: 'Scări de reprezentare. Alegerea scării și a formatului (LL28)' },
      ],
    },
    M2: {
      nume: 'Modulul II – Lăcătușărie generală', scurt: 'M II', an: 'clasa a IX-a E', sem: 1, cod: 'M II', tip: 'Laborator tehnologic', dosar: 'm2',
      indrumar: 'Manualul integrat al Modulului II (2026–2027)',
      endpoint: 'https://script.google.com/macros/s/AKfycbxw3j1pW1EEmoTte176-O9VXSjbDwxzRQIufz07SGuqAA4zHbKkRr-7sv4-9o8edyX1aQ/exec',
      lucrari: [
        { id: 'm2-s13-placa-reper', data: '2026-12-07', t: 'Placa-reper: citirea desenului, bazele și fișa de trasare (S13)' },
        { id: 'm2-s16-debitare', data: '2027-01-11', t: 'Fierăstrăul de mână: alegerea pânzei și lungimile de debitare (S16)' },
        { id: 'm2-s17-defecte-debitare', data: '2027-01-18', t: 'Analiza defectelor de debitare. Fișa de control (S17)' },
        { id: 'm2-s18-lungimi-desfasurate', data: '2027-01-25', t: 'Îndoirea: fibra neutră și lungimile desfășurate (S18)' },
        { id: 'm2-s23-regim-aschiere', data: '2027-03-08', t: 'Calculul regimului de așchiere pentru găurire și polizare (S23)' },
        { id: 'm2-s27-polizor', data: '2027-04-05', t: 'Polizorul: marcajul pietrelor, turația maximă admisă, montarea (S27)' },
        { id: 'm2-s28-gaurire', data: '2027-04-12', t: 'Găurirea: turațiile de lucru și verificarea ascuțirii burghiului (S28)' },
        { id: 'm2-s30-32-rebuturi-filetare', data: '2027-05-17', t: 'Rebuturile la găurire; diametrul tijei și al găurii pentru filetare (S30 + S32)' },
      ],
    },
    M3: {
      nume: 'Modulul III – Organe de mașini', scurt: 'M III', an: 'clasa a IX-a E', sem: 1, cod: 'M III', tip: 'Laborator tehnologic', dosar: 'm3',
      indrumar: 'Manualul integrat al Modulului III (2026–2027)',
      endpoint: 'https://script.google.com/macros/s/AKfycbx-gK35kFdB9oDbHgJf25S2Mfrro1pJ41aUdT-seQ1KpcpZ4FSVoD7IjHjwOwwIX-0k/exec',
      lucrari: [
        { id: 'm3-s13-arbori', data: '2026-12-09', t: 'Arborele standului: părțile componente, măsurarea și clasificarea arborilor (S13)' },
        { id: 'm3-s14-itinerar', data: '2026-12-16', t: 'Arborele standului: materialul, semifabricatul și itinerarul tehnologic (S14)' },
        { id: 'm3-s15-16-bataie-cuplaje', data: '2027-01-13', t: 'Bătaia radială cu comparatorul. Recunoașterea cuplajelor (S15 + S16)' },
        { id: 'm3-s20-lagare', data: '2027-02-10', t: 'Lagăre cu alunecare: recunoaștere, frecarea de alunecare și de rostogolire (S20)' },
        { id: 'm3-s25-ungere', data: '2027-03-24', t: 'Alegerea lubrifiantului. Ungerea unui lagăr cu gresorul (S25)' },
        { id: 'm3-s27-rulmenti', data: '2027-04-07', t: 'Rulmenții: părți componente și simbolizare (metoda mozaicului) (S27)' },
      ],
    },
    M4: {
      nume: 'Modulul IV – Asamblări mecanice', scurt: 'M IV', an: 'clasa a IX-a E', sem: 1, cod: 'M IV', tip: 'Instruire practică – pregătire virtuală', dosar: 'm4',
      indrumar: 'Manualul integrat al Modulului IV (2026–2027)',
      endpoint: 'https://script.google.com/macros/s/AKfycbyRGOywTNWalXTGMOrXCdYFbUivRYlbCLo7LBnWJ8Ea7Psa6yWtX-tx7aknA6zzWMitEQ/exec',
      lucrari: [
        { id: 'm4-01-nituire-sudura', data: '2026-12-07', t: 'Controlul îmbinării nituite și controlul vizual al sudurii cap la cap (IP · E3)' },
        { id: 'm4-02-lipire', data: '2026-12-14', t: 'Lipirea moale: pregătirea suprafețelor, cositorirea, lipirea prin suprapunere (IP)' },
        { id: 'm4-03-incleiere', data: '2027-01-11', t: 'Încleierea cu adeziv epoxidic. Încercarea epruvetei încleiate (IP · E4)' },
        { id: 'm4-04-organe-filetate', data: '2027-01-25', t: 'Identificarea și verificarea organelor filetate. Asamblarea cu șuruburi și piulițe (IP)' },
        { id: 'm4-05-cheie-dinamometrica', data: '2027-02-01', t: 'Strângerea cu cheia dinamometrică, în ordinea corectă (IP)' },
        { id: 'm4-06-asigurari', data: '2027-02-08', t: 'Asigurarea piulițelor împotriva autodesfacerii (IP)' },
        { id: 'm4-07-prezoane', data: '2027-03-08', t: 'Montarea prezoanelor și controlul asamblării filetate (IP · E5)' },
        { id: 'm4-08-pana', data: '2027-03-22', t: 'Montarea și demontarea roții pe arbore cu pană paralelă (IP)' },
        { id: 'm4-09-caneluri', data: '2027-03-29', t: 'Asamblarea canelată: alunecarea, jocul și bătaia butucului (IP)' },
        { id: 'm4-10-stifturi-bolturi', data: '2027-04-05', t: 'Poziționarea cu știfturi și articularea pe bolț (IP)' },
        { id: 'm4-11-con-inele', data: '2027-04-12', t: 'Asamblări prin frecare: capăt conic cu tuș, inele tronconice, brățări (IP)' },
        { id: 'm4-12-arcuri', data: '2027-05-17', t: 'Montarea arcurilor elicoidale de tracțiune și compresiune (IP)' },
        { id: 'm4-13-panou', data: '2027-05-24', t: 'Panoul de asamblări: schema de asamblare, demontare și remontare (IP · E7)' },
      ],
    },
  },
};

export function findLab(id) {
  for (const [k, d] of Object.entries(PORTAL.discipline)) {
    const i = d.lucrari.findIndex((l) => l.id === id);
    if (i >= 0) return { disc: k, nr: i + 1, info: d, lucrare: d.lucrari[i] };
  }
  return null;
}
