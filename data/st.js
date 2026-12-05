/* Leistungen Südtirol (TESTVERSION). Aufbau einer Leistung: siehe README.md.
 * Recherche Dezember 2026 nur über Suchergebnisse – offizielle Seiten (provinz.bz.it, civis.bz.it) konnten
 * nicht direkt geöffnet werden. Unsichere Punkte stehen in `verify`.
 */
(function () {
  const { v, L, eur, ct, has, kids } = H;
  const C = '2026-12';
  const B = (o) => BENEFITS.push(Object.assign({ c: 'ST', checked: C }, o));
  const CIVIS = id => `https://mycivis.civis.bz.it/de/Services/ServiceDetail/?lid=${id}`;
  const FAM = 'https://familie.provinz.bz.it/de/finanzielle-leistungen';
  const isee = p => H.stIsee(p);
  const resQ = { id: 'res5', t: 'Lebst du seit mindestens 5 Jahren ununterbrochen in Südtirol (oder insgesamt 15 Jahre)?', type: 'yn' };
  const resNo = a => a.res5 === false ? ['Wohnsitzvoraussetzung: 5 Jahre ununterbrochen oder 15 Jahre insgesamt in Südtirol.'] : [];

  /* ============ Existenzsicherung, Wohnen ============ */

  B({
    id: 'st-mindest', verify: 'Grundbetrag soziales Mindesteinkommen 2026 (Beschluss LR 1091/2025)', cat: 'Existenzsicherung',
    name: 'Soziales Mindesteinkommen (finanzielle Sozialhilfe)',
    what: 'Deckt den Grundbedarf, wenn das Einkommen der Familie nicht reicht – Prüfung über die EEVE.',
    amount: 'Differenz zum Grundbetrag (Beispiel des Landes: ca. 664 € für eine alleinlebende Person, Stand unklar)',
    pre(p) {
      if (p.income > H.stNeed(p) * 1.15) return null;
      return [p.income < H.stNeed(p) ? 3 : 2, `Einkommen nahe am Grundbedarf (grob ${eur(H.stNeed(p))} für deinen Haushalt).`];
    },
    q: [
      { id: 'res12', t: 'Hast du seit mindestens 12 Monaten deinen Wohnsitz in Südtirol?', type: 'yn' },
      { id: 'assets', t: 'Habt ihr nur wenig Erspartes (kein größeres Vermögen außer der eigenen Wohnung)?', type: 'yn' },
    ],
    ev(p, a) {
      const r = [];
      if (a.res12 === false) return [L.no, ['Nötig sind 12 Monate Wohnsitz (Nicht-EU-Bürger:innen: 5 Jahre).']];
      if (a.assets === false) return [L.no, ['Vermögen wird über die EEVE angerechnet.']];
      r.push('Antrag beim Dienst für finanzielle Sozialhilfe deines Sozialsprengels, meist für 3–6 Monate, danach erneuerbar.');
      if (p.cit === 'third') r.push('Nicht-EU-Bürger:innen: 5 Jahre Aufenthalt nötig.');
      return [p.income < H.stNeed(p) ? L.yes : L.maybe, r];
    },
    apply: { url: CIVIS(1001821), label: 'Info zum Antrag beim Sozialsprengel (myCIVIS)', online: false, note: 'Persönlich beim Sozialsprengel; EEVE vorher beim Patronat erstellen.' },
    info: 'https://leichte-sprache.provinz.bz.it/de/finanzielle-sozial-hilfe',
    src: ['https://www.provinz.bz.it/familie-soziales-gemeinschaft/soziale-notlagen/reddito-minimo-inserimento.asp', CIVIS(1001821)],
  });

  B({
    id: 'st-miete', verify: 'Mietgeld: Höchstbeträge und Nebenkostenpauschalen 2026', cat: 'Wohnen',
    name: 'Mietgeld (Beitrag für Miete und Wohnungsnebenkosten)',
    what: 'Monatlicher Beitrag zu Miete und Nebenkosten bei geringem Einkommen, über den Sozialsprengel.',
    amount: 'je nach EEVE; Nebenkostenpauschale ca. 120–195 € (Rentner:innen bis 250 €), Stand unklar',
    pre(p) {
      if (!['rent', 'own'].includes(p.housing)) return null;
      const lim = H.stNeed(p) * 1.6;
      if (p.income > lim) return null;
      return [p.housing === 'rent' ? 2 : 1, p.housing === 'rent' ? 'Mietwohnung und eher geringes Einkommen.' : 'Eigentümer:innen nur Nebenkostenanteil und nur bei sehr niedrigem Einkommen.'];
    },
    q: [
      { id: 'reg', t: 'Ist dein Mietvertrag registriert und läuft er auf deinen Namen?', type: 'yn', show: p => p.housing === 'rent' },
      { id: 'res12', t: 'Hast du seit mindestens 12 Monaten deinen Wohnsitz in Südtirol?', type: 'yn' },
    ],
    ev(p, a) {
      if (a.res12 === false) return [L.no, ['Nötig sind 12 Monate Wohnsitz (Nicht-EU-Bürger:innen: 5 Jahre).']];
      if (a.reg === false) return [L.no, ['Nur mit registriertem Mietvertrag.']];
      const share = p.income ? Math.round((p.housingCost || 0) / p.income * 100) : 0;
      return [p.housing === 'rent' && share >= 30 ? L.yes : L.maybe, [
        `Wohnkosten: ${share} % des Einkommens.`,
        'Antrag bis zum 20. eines Monats gilt ab dem 1. dieses Monats; Bezug höchstens 12 Monate, dann neu beantragen.']];
    },
    apply: { url: CIVIS(3511), label: 'Mietgeld (myCIVIS-Info)', online: false, note: 'Antrag beim Sozialsprengel des Wohnorts.' },
    info: 'https://www.provinz.bz.it/de/dienstleistungen-a-z.asp?bnsv_action=4&bnsv_psvid=1001824&bnsv_svid=1010159',
    src: [CIVIS(3511), 'https://www.provinz.bz.it/de/dienstleistungen-a-z.asp?bnsv_action=4&bnsv_psvid=1001824&bnsv_svid=1010159'],
  });

  B({
    id: 'st-wobi', cat: 'Wohnen',
    name: 'WOBI-Mietwohnung (sozialer Mietzins)',
    what: 'Wohnung des Instituts für sozialen Wohnbau zu sozialem oder bezahlbarem Mietzins – Vergabe nach Rangordnung.',
    amount: 'Miete deutlich unter Marktpreis (kein Geldbetrag)',
    pre(p) { return p.housing === 'rent' && p.income < H.stNeed(p) * 2.5 ? [2, 'Mieter:in mit kleinem bis mittlerem Einkommen.'] : null; },
    q: [{ id: 'res5', t: 'Lebst oder arbeitest du seit mindestens 5 Jahren in Südtirol?', type: 'yn' },
        { id: 'own', t: 'Besitzt du keine angemessene Wohnung?', type: 'yn' }],
    ev(p, a) {
      if (a.res5 === false) return [L.no, ['Voraussetzung: 5 Jahre Wohnsitz oder Arbeit in Südtirol.']];
      if (a.own === false) return [L.no, ['Nur ohne eigene angemessene Wohnung.']];
      return [L.maybe, ['Gesuch mit EEVE der letzten zwei Jahre; Rangordnung nach Punkten, Wartezeit möglich.', 'Bezahlbarer Mietzins (Bozen, Meran, Brixen) über eigene, befristete Ausschreibungen.']];
    },
    apply: { url: 'https://www.wobi.bz.it/de/gesuch', label: 'Gesuch beim WOBI', online: false },
    info: 'https://www.wobi.bz.it/de/gesuch',
    src: ['https://www.wobi.bz.it/de/gesuch'],
  });

  B({
    id: 'st-bonussociale', cat: 'Gebühren',
    name: 'Bonus sociale Strom und Gas',
    what: 'Rabatt auf Strom-, Gas- und Wasserrechnung – automatisch, wenn eine gültige ISEE-Erklärung (DSU) vorliegt.',
    amount: 'Strom 146–204 € pro Jahr je nach Haushaltsgröße, Gas zusätzlich',
    pre(p) {
      const lim = p.kids.length >= 4 ? 20000 : v('stBonusIsee');
      return isee(p) <= lim * 1.15 ? [isee(p) <= lim ? 3 : 2, `Geschätzter ISEE ca. ${eur(isee(p))} – Grenze ${eur(lim)}.`] : null;
    },
    q: [{ id: 'dsu', t: 'Hast du für dieses Jahr schon eine ISEE-Erklärung (DSU) gemacht?', type: 'yn' }],
    ev(p, a) {
      const r = ['Kein eigener Antrag: Der Rabatt kommt automatisch auf die Rechnung, sobald die DSU vorliegt.'];
      if (a.dsu === false) r.unshift('Erst die DSU beim Patronat/CAF oder online bei INPS machen – sie zählt auch für Kindergeld und andere Leistungen.');
      return [isee(p) <= v('stBonusIsee') ? L.yes : L.maybe, r];
    },
    apply: { url: 'https://arera.it/consumatori/bonus-sociale/bonus-sociale-per-disagio-economico/a-quanto-ammontano', label: 'Bonus sociale (ARERA, italienisch)', online: true, note: 'Automatisch über die ISEE-Erklärung.' },
    info: 'https://arera.it/consumatori/bonus-sociale/bonus-sociale-per-disagio-economico/a-quanto-ammontano',
    src: [RATES.stBonusIsee.src, 'https://arera.it/consumatori/bonus-sociale/bonus-sociale-per-disagio-economico/a-quanto-ammontano'],
  });

  /* ============ Familie ============ */

  B({
    id: 'st-lfg', cat: 'Familie',
    name: 'Landesfamiliengeld',
    what: 'Für Kinder bis zum Kindergarteneintritt bzw. bis 3 Jahre – unabhängig vom Einkommen.',
    amount: `${v('stLfg')} € pro Kind und Monat`,
    pre(p) { const k = kids(p, 3); return k ? [3, `${k} Kind/er unter 3 Jahren.`] : (has(p, 'pregnant') ? [2, 'Nach der Geburt beantragen.'] : null); },
    q: [resQ],
    ev(p, a) {
      if (a.res5 === false) return [L.no, resNo(a)];
      const r = [`${kids(p, 3)} × ${v('stLfg')} € pro Monat.`, 'Antrag innerhalb eines Jahres gilt rückwirkend, spätestens 3 Jahre nach der Geburt.'];
      if (p.cit === 'third') r.push('Nicht-EU-Bürger:innen: zusätzlich Deutsch oder Italienisch auf A2-Niveau.');
      return [L.yes, r];
    },
    apply: { url: CIVIS(1002540), label: 'Landesfamiliengeld beantragen (myCIVIS)', online: true, note: 'Online mit SPID/CIE oder beim Patronat.' },
    info: FAM,
    src: [CIVIS(1002540), FAM],
  });

  B({
    id: 'st-lfgplus', cat: 'Familie',
    name: 'Landesfamiliengeld+ (für Väter in Elternzeit)',
    what: 'Wenn der Vater in der Privatwirtschaft 1–3 volle Monate Elternzeit in den ersten 18 Lebensmonaten nimmt.',
    amount: '400–800 € pro Monat Elternzeit',
    pre(p) { return (kids(p, 2) || has(p, 'pregnant')) && p.partner ? [2, 'Baby im Haushalt – lohnt sich, wenn der Vater in Elternzeit geht.'] : null; },
    q: [{ id: 'priv', t: 'Arbeitet der Vater in der Privatwirtschaft und nimmt (oder plant) mindestens einen vollen Monat Elternzeit?', type: 'yn' }],
    ev(p, a) {
      if (a.priv === false) return [L.no, ['Nur für Väter in der Privatwirtschaft mit mindestens einem vollen Monat Elternzeit.']];
      return [L.yes, ['Antrag innerhalb von 90 Tagen nach Ende der Elternzeit.']];
    },
    apply: { url: 'https://provinz.bz.it/de/dienstleistungen-a-z.asp?bnsv_svid=1031824', label: 'Landesfamiliengeld+', online: true },
    info: FAM,
    src: ['https://provinz.bz.it/de/dienstleistungen-a-z.asp?bnsv_svid=1031824'],
  });

  B({
    id: 'st-lkg', cat: 'Familie',
    name: 'Landeskindergeld',
    what: 'Monatlich für Kinder bis 21 Jahre bei ISEE bis 46.000 €; höher für Kinder mit Behinderung.',
    amount: `${v('stLkg')[2]}–${v('stLkg')[0]} € pro Kind und Monat (ab 2027: +5 %)`,
    pre(p) {
      const k = kids(p, 21);
      if (!k) return null;
      return isee(p) <= 46000 ? [3, `${k} Kind/er, geschätzter ISEE ca. ${eur(isee(p))}.`] : [1, `Geschätzter ISEE über 46.000 €.`];
    },
    q: [resQ],
    ev(p, a) {
      if (a.res5 === false) return [L.no, resNo(a)];
      const t = v('stLkg'), i = isee(p), amt = i <= 15000 ? t[0] : i <= 30000 ? t[1] : t[2];
      return [i <= 46000 ? L.yes : L.no, [`Geschätzt ${kids(p, 21)} × ${amt} € pro Monat.`, 'Jährlich zwischen 1.1. und 30.9. neu beantragen; nach der Geburt innerhalb von 180 Tagen rückwirkend.', 'Läuft über die ISEE – dieselbe Erklärung wie für das staatliche Kindergeld.']];
    },
    apply: { url: CIVIS(1039624), label: 'Landeskindergeld beantragen (myCIVIS)', online: true },
    info: FAM,
    src: [CIVIS(1039624), RATES.stLkg.src],
  });

  B({
    id: 'st-auu', verify: 'Assegno unico 2026: exakte Tabellenwerte (nur aus Medien)', cat: 'Familie',
    name: 'Einheitliches Kindergeld (Assegno unico, INPS)',
    what: 'Staatliches Kindergeld ab dem 7. Schwangerschaftsmonat bis 21 Jahre – für alle, die Höhe hängt von der ISEE ab.',
    amount: `ca. ${ct(v('stAuu')[1])}–${ct(v('stAuu')[0])} € pro minderjährigem Kind und Monat`,
    pre(p) { const k = kids(p, 21); return k ? [3, `${k} Kind/er.`] : (has(p, 'pregnant') ? [3, 'Ab dem 7. Schwangerschaftsmonat.'] : null); },
    q: [{ id: 'dsu', t: 'Hast du eine aktuelle ISEE-Erklärung?', type: 'yn' }],
    ev(p, a) {
      const [mx, mn, lo, hi] = v('stAuu'), i = isee(p);
      const est = i <= lo ? mx : i >= hi ? mn : mx - (mx - mn) * (i - lo) / (hi - lo);
      const r = [`Geschätzt ca. ${eur(est)} pro minderjährigem Kind und Monat.`];
      if (a.dsu === false) r.push('Ohne ISEE gibt es nur den Mindestbetrag – die Erklärung lohnt sich fast immer.');
      return [L.yes, r];
    },
    apply: { url: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.assegno-unico-e-universale-per-i-figli-a-carico-55984.assegno-unico-e-universale-per-i-figli-a-carico.html', label: 'Antrag bei INPS', online: true, note: 'Online mit SPID/CIE oder kostenlos beim Patronat.' },
    info: 'https://familie.provinz.bz.it/de/einheitliches-kindergeld',
    src: ['https://familie.provinz.bz.it/de/einheitliches-kindergeld', RATES.stAuu.src],
  });

  B({
    id: 'st-nuovinati', cat: 'Familie',
    name: 'Bonus nuovi nati (Geburtenbonus INPS)',
    what: 'Einmalig 1.000 € für jedes 2026 geborene Kind bei ISEE bis 40.000 € (ohne Assegno unico gerechnet).',
    amount: '1.000 € einmalig',
    pre(p) { return kids(p, 1) || has(p, 'pregnant') ? [isee(p) <= 40000 ? 3 : 1, 'Baby im ersten Lebensjahr bzw. unterwegs.'] : null; },
    q: [{ id: 'y', t: 'Ist (oder wird) das Kind im laufenden Jahr geboren und ist die Geburt höchstens 120 Tage her?', type: 'yn' }],
    ev(p, a) {
      if (a.y === false) return [L.no, ['Antrag innerhalb von 120 Tagen nach der Geburt; gilt für Geburten im jeweiligen Jahr.']];
      return [isee(p) <= 40000 ? L.yes : L.no, ['Solange die Mittel reichen – rasch beantragen.']];
    },
    apply: { url: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.bonus-nuovi-nati.html', label: 'Bonus nuovi nati (INPS)', online: true },
    info: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.bonus-nuovi-nati.html',
    src: ['https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.bonus-nuovi-nati.html'],
  });

  B({
    id: 'st-kita', verify: 'Kita-/Tagesmutter-Tarife 2026 (undatiert)', cat: 'Familie',
    name: 'Ermäßigte Tarife für Kita und Tagesmutter',
    what: 'Der Stundentarif für Kleinkindbetreuung richtet sich nach der EEVE der Familie.',
    amount: 'ca. 0,90–3,65 € pro Stunde',
    pre(p) { return kids(p, 3) ? [2, 'Kleinkind im Haushalt.'] : null; },
    q: [],
    ev() { return [L.maybe, ['Tarif nach EEVE, höchstens 1.920 ermäßigte Stunden pro Jahr. Zusätzlich gibt es den staatlichen Bonus asilo nido (bis 3.600 € pro Jahr bei ISEE unter 40.000 €).']]; },
    apply: { url: 'https://familie.provinz.bz.it/de/kindertagesstaetten-kita', label: 'Kita und Tagesmutter (Land)', online: false, note: 'Antrag beim Sozialsprengel bzw. Träger.' },
    info: 'https://familie.provinz.bz.it/de/tagesmutter-tagesvater',
    src: ['https://familie.provinz.bz.it/de/kindertagesstaetten-kita', 'https://familie.provinz.bz.it/de/tagesmutter-tagesvater'],
  });

  B({
    id: 'st-erziehung', cat: 'Familie',
    name: 'Rentenabsicherung für Erziehungszeiten (Region)',
    what: 'Die Region zahlt Beiträge zur Rente für Zeiten, in denen du wegen kleiner Kinder nicht oder Teilzeit arbeitest.',
    amount: 'Beitrag zu den Rentenbeiträgen (Höhe je nach Fall)',
    pre(p) { return kids(p, 5) && ['parental', 'other', 'employed'].includes(p.status) ? [2, 'Kleinkind im Haushalt.'] : null; },
    q: [{ id: 'part', t: 'Bist du wegen der Kinderbetreuung in Elternzeit, Teilzeit oder nicht erwerbstätig?', type: 'yn' }],
    ev(p, a) { return a.part === false ? [L.no, ['Nur für Zeiten ohne bzw. mit reduzierter Arbeit wegen der Kinder.']] : [L.maybe, ['Antrag nur über ein Patronat – dort auch Beratung, ob es sich für deine Rente lohnt.']]; },
    apply: { url: 'https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=1046', label: 'Info (myCIVIS)', online: false, note: 'Antrag über ein Patronat.' },
    info: 'https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=1046',
    src: ['https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=1046'],
  });

  /* ============ Ausbildung, Mobilität ============ */

  B({
    id: 'st-studien', cat: 'Ausbildung',
    name: 'Studienbeihilfe des Landes (Universität)',
    what: 'Für Studierende je nach FWL aus der EEVE und Studienerfolg.',
    amount: 'je nach FWL',
    pre(p) { return p.status === 'student' ? [2, 'Studium angegeben.'] : (p.kids.some(a => a >= 18 && a < 27) ? [1, 'Erwachsenes Kind – falls es studiert.'] : null); },
    q: [],
    ev() { return [L.maybe, ['Antrag jährlich im Herbst (2026/27: 22.9.–3.11.2026, abgelaufen). Nächstes Fenster voraussichtlich Herbst 2027.', 'Zusätzlich gibt es Leistungsstipendien.']]; },
    apply: { url: CIVIS(1005280), label: 'Studienbeihilfe (myCIVIS)', online: true },
    info: 'https://news.provinz.bz.it/de/news/studienbeihilfen-gesuchstellung-bis-3-november-moglich',
    src: [CIVIS(1005280), 'https://news.provinz.bz.it/de/news/studienbeihilfen-gesuchstellung-bis-3-november-moglich'],
  });

  B({
    id: 'st-heimschueler', cat: 'Ausbildung',
    name: 'Beihilfen für Schüler:innen (Heim, Fahrt)',
    what: 'Beihilfe für Schüler:innen im Heim oder in Privatunterkunft und Kilometergeld, wenn es keinen Schultransport gibt.',
    amount: 'Heim: bis ca. 3.200 € pro Schuljahr je nach FWL',
    pre(p) { return p.kids.some(a => a >= 14 && a < 20) ? [2, 'Kind im Oberschulalter.'] : null; },
    q: [],
    ev() { return [L.maybe, ['Jährliche Fenster: Heimschüler im Frühjahr (2026: 16.3.–15.5.), Kilometergeld im Sommer (2026: 15.6.–24.7.).']]; },
    apply: { url: 'https://bildungsfoerderung.provinz.bz.it/de/studienbeihilfen-schueler', label: 'Beihilfen für Schüler:innen', online: true },
    info: 'https://bildungsfoerderung.provinz.bz.it/de/erstattung-des-kilometergeldes-fur-den-transport-der-eigenen-kinder-zur-schule',
    src: ['https://bildungsfoerderung.provinz.bz.it/de/studienbeihilfen-schueler'],
  });

  B({
    id: 'st-pass', cat: 'Mobilität',
    name: 'südtirolmobil U19 Pass und 65+ Pass',
    what: 'Stark ermäßigte Jahreskarten für Bus und Bahn in Südtirol.',
    amount: 'U19: 21 € pro Schuljahr · 65+: 150 € / 75 € (ab 70) / 20 € (ab 75)',
    pre(p) {
      if (p.age >= 65) return [3, 'Ab 65 Jahren.'];
      if (p.age < 19 || p.kids.some(a => a >= 6 && a < 19)) return [3, 'Unter 19 im Haushalt.'];
      return null;
    },
    q: [],
    ev(p) { return [L.yes, [p.age >= 65 ? `Für dich: ${p.age >= 75 ? '20' : p.age >= 70 ? '75' : '150'} € pro Jahr.` : 'U19 Pass: 21 € für das ganze Schuljahr.']]; },
    apply: { url: 'https://portal.suedtirolmobil.info/suedtirolpass_beantragen/index.php?page=request.start', label: 'Pass beantragen (südtirolmobil)', online: true },
    info: 'https://www.suedtirolmobil.info/de/tickets/ticketfinder/suedtirol-pass-abo',
    src: ['https://www.suedtirolmobil.info/de/tickets/ticketfinder/suedtirol-pass-abo', 'https://www.suedtirolmobil.info/en/tickets/ticket-finder/suedtirolmobil-65-pass'],
  });

  /* ============ Arbeit ============ */

  B({
    id: 'st-naspi', cat: 'Arbeit',
    name: 'NASpI – Arbeitslosengeld (INPS)',
    what: 'Bei unfreiwilligem Jobverlust, wenn in den letzten 4 Jahren mindestens 13 Beitragswochen vorliegen.',
    amount: `bis ${ct(v('stNaspiMax'))} € brutto pro Monat`,
    pre(p) { return p.status === 'unemployed' ? [3, 'Arbeitsuchend angegeben.'] : null; },
    q: [{ id: 'vol', t: 'Hast du den Job unfreiwillig verloren (Kündigung durch den Arbeitgeber, Vertragsende, gerechtfertigte Kündigung)?', type: 'yn' }],
    ev(p, a) {
      if (a.vol === false) return [L.no, ['Bei eigener Kündigung in der Regel kein Anspruch (Ausnahme: gerechtfertigter Grund).']];
      return [L.yes, ['Dauer: halb so viele Wochen wie Beitragswochen in den letzten 4 Jahren.', 'Rasch beantragen (Frist 68 Tage nach Jobende) – online oder beim Patronat.']];
    },
    apply: { url: 'https://www.inps.it/de/de.informationen-deutscher.arbeitslosigkeit-arbeitsaussetzung-und-arbeitnehme.arbeitslosenunterstutzung.naspi-monatliches-arbeitslosengeld-fur-arbeitnehme.html', label: 'NASpI (INPS, deutsch)', online: true },
    info: 'https://info-arbeit.provinz.bz.it/a-info/A-Info-arbeitslosengeld-indennita-disoccupazione.pdf',
    src: [RATES.stNaspiMax.src, 'https://info-arbeit.provinz.bz.it/a-info/A-Info-arbeitslosengeld-indennita-disoccupazione.pdf'],
  });

  /* ============ Gesundheit, Pflege ============ */

  B({
    id: 'st-pflege', verify: 'Pflegegeld-Beträge: Stand (undatiert auf myCIVIS)', cat: 'Gesundheit',
    name: 'Pflegegeld (Pflegesicherung Südtirol)',
    what: 'Für pflegebedürftige Menschen mit Wohnsitz in Südtirol – unabhängig vom Einkommen.',
    amount: `${v('stPflege')[0]} € (Stufe 1) bis ${eur(v('stPflege')[3])} (Stufe 4) pro Monat`,
    pre(p) { return has(p, 'care') || has(p, 'carer') ? [3, 'Pflegebedarf angegeben.'] : null; },
    q: [],
    ev() { return [L.yes, ['Antrag beim Patronat oder Sozialsprengel (Bozen und Überetsch nur Patronat) mit hausärztlichem Zeugnis.', 'Einstufung zu Hause innerhalb von 60 Tagen; Pflegetelefon 848 800 277.']]; },
    apply: { url: CIVIS(1016144), label: 'Pflegegeld (myCIVIS)', online: false, note: 'Antrag über Patronat oder Sozialsprengel.' },
    info: 'https://www.provinz.bz.it/familie-soziales-gemeinschaft/senioren/pflegegeld.asp',
    src: ['https://www.provinz.bz.it/familie-soziales-gemeinschaft/senioren/pflegegeld.asp', CIVIS(1016144)],
  });

  B({
    id: 'st-angehoerige', cat: 'Pflege',
    name: 'Rentenabsicherung für pflegende Angehörige (Region)',
    what: 'Die Region zahlt Rentenbeiträge, wenn du eine:n Angehörige:n mit Pflegestufe 2–4 zu Hause pflegst.',
    amount: 'bis 4.000 € Rentenbeiträge pro Jahr',
    pre(p) { return has(p, 'carer') ? [3, 'Du pflegst eine:n Angehörige:n.'] : null; },
    q: [{ id: 'st', t: 'Hat die gepflegte Person Pflegestufe 2, 3 oder 4?', type: 'yn' }, resQ],
    ev(p, a) {
      if (a.st === false) return [L.no, ['Nur bei Pflegestufe 2–4.']];
      if (a.res5 === false) return [L.no, resNo(a)];
      return [L.yes, ['Nicht einkommensabhängig. Antrag über ein Patronat.']];
    },
    apply: { url: CIVIS(1008340), label: 'Info (myCIVIS)', online: false, note: 'Antrag über ein Patronat.' },
    info: CIVIS(1008340),
    src: [CIVIS(1008340)],
  });

  B({
    id: 'st-invalid', cat: 'Gesundheit',
    name: 'Zivilinvalidität: Begleitungsgeld und Rente',
    what: 'Leistungen für anerkannte Zivilinvalide, Zivilblinde und Gehörlose – in Südtirol zahlt das Land.',
    amount: `Begleitungsgeld ${ct(v('stBegl'))} € pro Monat (bei 100 % mit Begleitungsbedarf)`,
    pre(p) { return has(p, 'disability') ? [3, 'Behinderung angegeben.'] : null; },
    q: [{ id: 'rec', t: 'Ist die Invalidität bereits vom Sanitätsbetrieb anerkannt?', type: 'yn' }],
    ev(p, a) {
      if (a.rec === false) return [L.maybe, ['Zuerst Anerkennung beim Invalidenbüro des Sanitätsbetriebs beantragen (auch über ein Patronat); die Geldleistung folgt dann automatisch.']];
      return [L.yes, ['Begleitungsgeld ohne Einkommensgrenze; die Rente hat eine Einkommensgrenze.']];
    },
    apply: { url: CIVIS(1014340), label: 'Zivilinvalidität (myCIVIS)', online: false },
    info: CIVIS(1014340),
    src: [CIVIS(1014340)],
  });

  /* ============ Gebühren ============ */

  B({
    id: 'st-rai', cat: 'Gebühren',
    name: 'Befreiung von der RAI-Rundfunkgebühr',
    what: 'Ab 75 Jahren bei sehr kleinem Einkommen (mit Ehepartner:in höchstens 8.000 € pro Jahr).',
    amount: '90 € pro Jahr gespart',
    pre(p) { return p.age >= 75 && p.income * 12 <= 9000 ? [3, 'Ab 75 und kleines Einkommen.'] : null; },
    q: [{ id: 'alone', t: 'Lebt sonst niemand mit eigenem Einkommen im Haushalt (außer Pflegekraft/Haushaltshilfe)?', type: 'yn' }],
    ev(p, a) { return a.alone === false ? [L.no, ['Nicht möglich, wenn weitere Personen mit Einkommen im Haushalt leben.']] : [L.yes, ['Ersatzerklärung an die Agenzia delle Entrate: bis 31.1. für das ganze Jahr, bis 30.6. für das zweite Halbjahr.']]; },
    apply: { url: 'https://www.agenziaentrate.gov.it/portale/aree-tematiche/canone-tv/casi-di-esonero/ultrasettantacinquenni', label: 'Befreiung beantragen (Agenzia Entrate)', online: false },
    info: 'https://www.agenziaentrate.gov.it/portale/aree-tematiche/canone-tv/casi-di-esonero/ultrasettantacinquenni',
    src: ['https://www.agenziaentrate.gov.it/portale/aree-tematiche/canone-tv/casi-di-esonero/ultrasettantacinquenni'],
  });

  /* ============ Vorhaben ============ */

  B({
    id: 'st-wbf', verify: 'Wohnbauförderung: Datum der Grundbeträge, Sozialbindung 10 oder 20 Jahre', cat: 'Bauen & Kaufen', plan: 'build',
    name: 'Wohnbauförderung Erstwohnung (Land)',
    what: 'Einmaliger Beitrag für Bau, Kauf oder Wiedergewinnung der Erstwohnung; seit 2026 zusätzlich ein begünstigtes Darlehen.',
    amount: 'Grundbetrag 35.000 € (1 Person) bis 76.000 €, davon 50–100 % je nach Einkommen; Sanierung 30 % bis 40.000 €',
    pre(p) { return has(p, 'build') ? [2, 'Bauen oder Kaufen geplant.'] : null; },
    q: [{ id: 'first', t: 'Wäre es deine erste Wohnung (du besitzt keine angemessene Wohnung)?', type: 'yn' }],
    ev(p, a) {
      if (a.first === false) return [L.no, ['Nur für die Erstwohnung.']];
      return [L.maybe, ['Höhe nach EEVE der letzten zwei Jahre; höchstens 40 % der Kosten.', 'Neu seit 2026: begünstigtes Darlehen 50.000–250.000 € (Paare bis 350.000 €) über Partnerbanken.', 'Antrag nur digital (SPID/CIE). Kauf von Verwandten 1. Grades ist ausgeschlossen.']];
    },
    apply: { url: CIVIS(1032948), label: 'Wohnbauförderung Kauf (myCIVIS)', online: true, note: 'Neubau und Wiedergewinnung haben eigene Anträge.' },
    links: [{ url: CIVIS(1032904), label: 'Neubau' }, { url: CIVIS(1033085), label: 'Wiedergewinnung' }, { url: CIVIS(1004580), label: 'Online-Berechnung' }],
    info: 'https://gefoerderter-wohnbau.provinz.bz.it/',
    src: ['https://gefoerderter-wohnbau.provinz.bz.it/', 'https://news.provinz.bz.it/de/news/begunstigtes-darlehen-neue-forderschiene-ab-janner-2026'],
  });

  B({
    id: 'st-energie', verify: 'Richtlinien Energieförderung 2027 und Sätze für Gebäudesanierung', cat: 'Sanieren & Energie', plan: 'renovate',
    name: 'Energieförderung des Landes (Wärmepumpe, Sanierung)',
    what: 'Zuschuss für Wärmepumpe mit Photovoltaik, Solarthermie und energetische Sanierung – Antrag vor Arbeitsbeginn.',
    amount: 'Wärmepumpe + PV 60 % (Kondominien 80 %), Solarthermie 40 %',
    pre(p) { return has(p, 'renovate') ? [2, 'Sanierung geplant.'] : null; },
    q: [],
    ev() { return [L.maybe, ['Antragsfenster 2026 (1.1.–31.5.) ist vorbei; ein neues Fenster ab Jänner 2027 ist zu erwarten.', 'Wichtig: Antrag vor Beginn der Arbeiten. PV nur zusammen mit Wärmepumpe.']]; },
    apply: { url: CIVIS(1003596), label: 'Energieförderung (myCIVIS)', online: true },
    info: 'https://umwelt.provinz.bz.it/de/energie-klima/beitraege',
    src: ['https://umwelt.provinz.bz.it/de/energie-klima/beitraege', 'https://news.provinz.bz.it/de/news/energieforderungen-landesregierung-genehmigt-richtlinien-2026'],
  });

  B({
    id: 'st-steuerbonus', cat: 'Sanieren & Energie', plan: 'renovate', until: '2026-12-31',
    name: 'Steuerbonus Sanierung (Bonus Ristrutturazioni / Ecobonus)',
    what: 'Ein Teil der Sanierungskosten wird über 10 Jahre von der Einkommensteuer abgezogen.',
    amount: '2026: 50 % (Hauptwohnung) bzw. 36 %, höchstens 96.000 € pro Einheit; 2027: 36 % bzw. 30 %',
    eu: 'Ein Teil der Bauboni (Superbonus/Ecobonus) wurde über den EU-Aufbauplan PNRR finanziert.',
    pre(p) { return has(p, 'renovate') || has(p, 'build') ? [2, 'Sanierung geplant – wirkt nur, wenn du Einkommensteuer zahlst.'] : null; },
    q: [],
    ev(p) { return [p.income > 1200 ? L.yes : L.maybe, ['Kein Antrag: Abzug in der Steuererklärung (730/Redditi). Zahlung per „bonifico parlante“.', 'Für Arbeiten bis 31.12.2026 gilt noch der höhere Satz.']]; },
    apply: { url: 'https://www.agenziaentrate.gov.it/portale/aree-tematiche/casa/agevolazioni/agevolazioni-per-le-ristrutturazioni-edilizie', label: 'Agenzia delle Entrate (italienisch)', online: false },
    info: 'https://www.agenziaentrate.gov.it/portale/documents/d/guest/ristrutturazioni_edilizie_le_agevolazioni_fiscali-1',
    src: ['https://www.agenziaentrate.gov.it/portale/aree-tematiche/casa/agevolazioni/agevolazioni-per-le-ristrutturazioni-edilizie'],
  });

  B({
    id: 'st-eauto', cat: 'E-Auto', plan: 'ecar',
    name: 'Landesbeitrag E-Auto und Wallbox',
    what: 'Zuschuss für E-Autos, Plug-in-Hybride, leichte E-Fahrzeuge und private Ladestationen.',
    amount: '2026: E-Auto 2.000 € (+ Händlerrabatt), Wallbox 80 % bis 1.000 € · ab 2027: bis 6.000 € je nach ISEE und Verschrottung',
    pre(p) { return has(p, 'ecar') ? [3, 'E-Auto geplant.'] : null; },
    q: [{ id: 'buy', t: 'Hast du die Rechnung schon bekommen?', type: 'yn' }],
    ev(p, a) {
      if (a.buy === true) return [L.no, ['Antrag muss vor der Rechnung gestellt werden.']];
      return [L.yes, ['Antrag über myCIVIS vor dem Kauf; Fahrzeug danach 2 Jahre halten.', 'Ab 2027 neue Staffelung: 2.000 € Grundbetrag, bis zu 2.000 € mehr je nach ISEE, weitere 2.000 € bei Verschrottung.']];
    },
    apply: { url: CIVIS(1043605), label: 'E-Auto-Beitrag (myCIVIS)', online: true },
    links: [{ url: CIVIS(1043645), label: 'Wallbox' }],
    info: 'https://mobilitaet.provinz.bz.it/de/elektromobilitaet',
    src: ['https://mobilitaet.provinz.bz.it/de/elektromobilitaet', 'https://news.provinz.bz.it/de/news/neue-ausrichtung-der-forderung-fur-emissionsfreie-fahrzeuge'],
  });

  B({
    id: 'st-gruendung', verify: 'Eigene Gründungsprämie des Landes 2027?', cat: 'Gründen', plan: 'found',
    name: 'Förderungen für Gründung und Kleinunternehmen',
    what: 'Keine eigene Gründungsprämie des Landes gefunden – aber Investitions- und Digitalisierungsbeiträge sowie staatliche Programme.',
    amount: 'Digitalisierung 60 %; staatlich: zinslose Darlehen für Frauen und Junge (Nuove imprese a tasso zero)',
    pre(p) { return has(p, 'found') ? [2, 'Gründung geplant.'] : null; },
    q: [],
    ev() { return [L.maybe, ['Investitionsbeiträge für Kleinunternehmen: Ausschreibung 2027 vom 4.1. bis 31.3.2027.', 'Beratung: Gründerservice der Handelskammer bzw. Abteilung Wirtschaft.']]; },
    apply: { url: 'https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=3348', label: 'Investitionsbeiträge Kleinunternehmen (myCIVIS)', online: true },
    links: [{ url: 'https://europa.provinz.bz.it/de/ausschreibungen-und-aufrufe', label: 'Staatliche und EU-Aufrufe' }],
    info: 'https://landesregierung.provinz.bz.it/de/news/investionsbeitrage-fur-kleinunternehmen-ausschreibung-2027-genehmigt',
    src: ['https://landesregierung.provinz.bz.it/de/news/investionsbeitrage-fur-kleinunternehmen-ausschreibung-2027-genehmigt', 'https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=3362'],
  });

  B({
    id: 'st-weiterbildung', verify: 'Obergrenze Weiterbildungsbeitrag: 1.500 € pro Kurs oder 3.000 € pro Jahr', cat: 'Weiterbildung', plan: 'training',
    name: 'Beitrag für berufliche Weiterbildung und ESF+-Kurse',
    what: 'Das Land erstattet bis 80 % der Kursgebühr; dazu kostenlose, vom EU-Sozialfonds finanzierte Kurse.',
    amount: 'bis 80 % der Gebühr (Kurs ab 400 €)',
    eu: 'Die kostenlosen ESF+-Kurse finanziert der Europäische Sozialfonds Plus mit.',
    pre(p) { return has(p, 'training') ? [2, 'Weiterbildung geplant.'] : null; },
    q: [{ id: 'priv', t: 'Arbeitest du in der Privatwirtschaft (oder bist nach einer solchen Stelle arbeitsuchend)?', type: 'yn' }],
    ev(p, a) {
      const r = ['Keine Sprachkurse und Führerscheine; Auszahlung nach Kursende.', 'Kostenlose ESF+-Kurse: Anmeldung über das Portal der genehmigten Projekte.'];
      return [a.priv === false ? L.maybe : L.yes, a.priv === false ? ['Der Landesbeitrag gilt für Beschäftigte der Privatwirtschaft – die ESF+-Kurse stehen aber vielen offen.', ...r.slice(1)] : r];
    },
    apply: { url: CIVIS(1038487), label: 'Weiterbildungsbeitrag (myCIVIS)', online: true },
    links: [{ url: 'https://europa.provinz.bz.it/de/ausbildungs-und-lernpfade-fse', label: 'ESF+-Kurse' }],
    info: 'https://europa.provinz.bz.it/de/ausbildungs-und-lernpfade-fse',
    src: [CIVIS(1038487), 'https://europa.provinz.bz.it/de/ausbildungs-und-lernpfade-fse'],
  });

  B({
    id: 'st-kultur', cat: 'Kunst & Kultur', plan: 'artist',
    name: 'Kulturförderung des Landes (Künstlerhilfen, Stipendien)',
    what: 'Projekt- und Ergänzungsbeiträge, Künstlerhilfen und Arbeitsstipendien für Kunstschaffende aus Südtirol.',
    amount: 'bis 80 % der Kosten; Hilfen und Stipendien bis 20.000 €',
    pre(p) { return has(p, 'artist') ? [2, 'Künstlerische Tätigkeit angegeben.'] : null; },
    q: [{ id: 'bz', t: 'Stammst du aus Südtirol oder bist du seit mindestens 2 Jahren hier künstlerisch tätig?', type: 'yn' }],
    ev(p, a) { return a.bz === false ? [L.no, ['Voraussetzung: aus Südtirol oder mindestens 2 Jahre hier tätig.']] : [L.yes, ['Frist: 31. Jänner des Förderjahres – für 2027 also bis 31.1.2027.']]; },
    apply: { url: 'https://mycivis.civis.bz.it/de/Services/ServiceDetail/?id=1095', label: 'Kulturförderung (myCIVIS)', online: true },
    info: 'https://deutsche-kultur.provinz.bz.it/de/kultur/finanzielle-foerderung-kultur',
    src: ['https://deutsche-kultur.provinz.bz.it/de/kultur/finanzielle-foerderung-kultur'],
  });
})();
