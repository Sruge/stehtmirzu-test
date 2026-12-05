/* EU-Programme für Einzelpersonen und EU-Rechte (für AT, DE und Südtirol).
 * Recherche Dezember 2026 über Suchergebnisse. Indirekt EU-finanzierte Leistungen tragen stattdessen
 * das Feld `eu` (Hinweis an der Leistung), z. B. Kesseltausch (AT), Heizungsförderung (DE), Steuerbonus (ST).
 */
(function () {
  const { L, kids } = H;
  const YE = 'https://europa.eu/youreurope';
  const B = (o) => ['AT', 'DE', 'ST'].forEach(c => {
    const x = typeof o === 'function' ? o(c) : o;
    BENEFITS.push(Object.assign({ checked: '2026-12', cat: 'EU' }, x, { c, id: `${c.toLowerCase()}-${x.id}` }));
  });

  B({
    id: 'eu-discover', verify: 'DiscoverEU: Termine der Runden 2027',
    name: 'DiscoverEU – gratis Interrail mit 18',
    what: 'Die EU verlost Bahnpässe für bis zu 30 Tage Reisen durch Europa an 18-Jährige (Quiz-Bewerbung).',
    amount: 'Reisepass gratis (Interrail), plus Rabattkarte',
    pre(p) {
      if (p.age === 17 || p.age === 18) return [2, 'Du bist im passenden Alter.'];
      if (p.kids.some(a => a === 17 || a === 18)) return [2, 'Ein Kind im Haushalt ist 17 oder 18.'];
      return null;
    },
    q: [],
    ev() { return [L.maybe, ['Bewerbung über das European Youth Portal, meist im Frühjahr und Herbst je zwei Wochen. Teilnehmen kann, wer im jeweiligen Jahrgang 18 ist.', 'Plätze werden über ein Quiz vergeben – nicht alle bekommen einen Pass.']]; },
    apply: { url: 'https://youth.europa.eu/discovereu_en', label: 'DiscoverEU (European Youth Portal)', online: true },
    info: 'https://youth.europa.eu/discovereu_en',
    src: ['https://youth.europa.eu/discovereu_en', 'https://www.eacea.ec.europa.eu/news-events/news/new-application-round-discovereu-now-open-2026-04-08_en'],
  });

  B({
    id: 'eu-esk', cat: 'EU',
    name: 'Europäisches Solidaritätskorps (Freiwilligendienst)',
    what: 'Freiwilligeneinsatz im In- oder Ausland für 18- bis 30-Jährige – Reise, Unterkunft und Verpflegung trägt das Projekt.',
    amount: 'Kosten übernommen, dazu Taschengeld',
    pre(p) { return p.age >= 17 && p.age <= 30 ? [2, '17–30 Jahre: Registrierung ab 17, Einsatz ab 18.'] : null; },
    q: [],
    ev() { return [L.maybe, ['Registrierung im Portal; danach bewirbt man sich bei Projekten oder wird von Organisationen kontaktiert. Ein Platz ist nicht garantiert.']]; },
    apply: { url: 'https://youth.europa.eu/solidarity/register', label: 'Registrieren (European Youth Portal)', online: true },
    info: 'https://youth.europa.eu/solidarity',
    src: ['https://youth.europa.eu/solidarity'],
  });

  B(c => ({
    id: 'eu-erasmus',
    name: 'Erasmus+ – Studium, Praktikum oder Lehre im Ausland',
    what: 'Zuschuss für Auslandssemester, Praktika und Auslandsaufenthalte während der Lehre bzw. Ausbildung.',
    amount: 'Studium: ca. 540–600 € pro Monat (Sätze 2026/27 in DE), Lehre: Reise- und Aufenthaltskosten',
    pre(p) {
      if (p.status === 'student') return [2, 'Studium angegeben.'];
      if (p.status === 'apprentice') return [2, 'Lehre bzw. Ausbildung angegeben.'];
      return null;
    },
    q: [],
    ev(p) {
      return [L.maybe, [p.status === 'student'
        ? 'Bewerbung über das International Office deiner Hochschule, nicht direkt bei der EU.'
        : c === 'AT' ? 'Bewerbung über Lehrbetrieb, Berufsschule oder Pool-Projekte (z. B. IFA); zusätzlich Praktikumsprämie über die WKO-Lehrlingsstelle.'
        : c === 'DE' ? 'Bewerbung über Ausbildungsbetrieb, Berufsschule oder Kammer (Nationale Agentur beim BIBB).'
        : 'Bewerbung über Schule, Betrieb oder Träger, nicht direkt bei der EU.']];
    },
    apply: c === 'AT'
      ? { url: 'https://www.wko.at/lehre/foerderung-auslandspraktikum-lehre', label: 'Auslandspraktikum in der Lehre (WKO)', online: false, note: 'Studierende: International Office der Hochschule.' }
      : { url: 'https://erasmus-plus.ec.europa.eu', label: 'Erasmus+ (EU)', online: false, note: 'Bewerbung über Hochschule, Schule oder Betrieb.' },
    info: 'https://erasmus-plus.ec.europa.eu',
    src: ['https://presse.oead.at/fileadmin/Dokumente/oead.at/Presse/OeAD_Factsheet_Erasmus_Berufsbildung.pdf'],
  }));

  B(c => ({
    id: 'eu-diff', verify: 'Differenzzahlung: Formulare und Stellen je Land prüfen',
    name: 'Familienleistungen über die Grenze (Differenzzahlung)',
    what: 'Arbeitet oder lebt ein Elternteil in einem anderen EU-Land, zahlt das vorrangige Land – das andere zahlt die Differenz, wenn seine Leistung höher ist.',
    amount: 'Differenz zwischen den Familienleistungen beider Länder',
    pre(p) { return kids(p, 25) ? [1, 'Nur wenn ein Elternteil in einem anderen EU-Land arbeitet oder lebt.'] : null; },
    q: [{ id: 'x', t: 'Arbeitet oder lebt ein Elternteil in einem anderen EU-Land (z. B. Grenzgänger:in)?', type: 'yn' }],
    ev(p, a) {
      if (a.x !== true) return [L.no, ['Nur relevant bei Arbeit oder Wohnsitz in verschiedenen EU-Ländern.']];
      return [L.yes, [c === 'AT' ? 'Antrag auf Ausgleichs- bzw. Differenzzahlung mit Formular Beih38 beim Finanzamt Österreich.'
        : c === 'ST' ? 'Häufig bei Grenzgänger:innen nach Österreich: Italien zahlt den Assegno unico nur bis 21, Österreich kann für ältere Kinder die Differenz zahlen.'
        : 'Bei der Familienkasse melden; sie klärt mit dem anderen Land, wer vorrangig zahlt.']];
    },
    apply: c === 'AT'
      ? { url: 'https://www.oesterreich.gv.at/de/themen/familie_und_partnerschaft/finanzielle-unterstuetzungen/Grenzüberschreitende-Familienleistungen-in-der-EU', label: 'Grenzüberschreitende Familienleistungen (oesterreich.gv.at)', online: true }
      : { url: `${YE}/citizens/family/children/benefits/`, label: 'Familienleistungen in der EU (Your Europe)', online: false },
    info: `${YE}/citizens/family/children/benefits/`,
    src: [`${YE}/citizens/family/children/benefits/`],
  }));

  B(c => ({
    id: 'eu-u2',
    name: 'Arbeitslosengeld zur Jobsuche ins EU-Ausland mitnehmen (PD U2)',
    what: 'Wer Arbeitslosengeld bezieht, kann es 3 Monate (verlängerbar auf 6) bei der Jobsuche in einem anderen EU-Land weiter bekommen.',
    amount: 'Arbeitslosengeld läuft weiter',
    pre(p) { return p.status === 'unemployed' ? [1, 'Nur wenn du im EU-Ausland Arbeit suchen willst.'] : null; },
    q: [{ id: 'abroad', t: 'Willst du in einem anderen EU-Land Arbeit suchen?', type: 'yn' }],
    ev(p, a) {
      if (a.abroad !== true) return [L.no, ['Nur für die Jobsuche im EU-Ausland.']];
      return [L.yes, [`Vorher meist 4 Wochen arbeitslos gemeldet sein, Formular U2 vor der Abreise bei ${c === 'AT' ? 'AMS' : c === 'DE' ? 'der Arbeitsagentur' : 'INPS'} beantragen und dich im Zielland binnen 7 Tagen melden.`]];
    },
    apply: { url: `${YE}/citizens/work/finding-job-abroad/transferring-unemployment-benefits/index_en.htm`, label: 'Arbeitslosengeld mitnehmen (Your Europe)', online: false },
    info: `${YE}/citizens/work/finding-job-abroad/transferring-unemployment-benefits/index_en.htm`,
    src: [`${YE}/citizens/work/finding-job-abroad/transferring-unemployment-benefits/index_en.htm`],
  }));
})();
