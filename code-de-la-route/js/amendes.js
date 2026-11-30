/* Amendes et sanctions — données extraites de securite-routiere.gouv.fr (API JSON : ajouter ?_format=json à une page).
   Récupérées le 30/11/2026. Mettre à jour avec : python3 outils/maj-amendes.py */
(function () {
  const B = 'https://www.securite-routiere.gouv.fr';
  const SRC = {
    radar: { u: B + '/radars/radars-et-sanctions/sanctions-suite-un-flash-radar', d: '20/05/2022' },
    vitesse: { u: B + '/reglementation-liee-aux-risques/reglementation-de-la-vitesse-au-volant', d: '23/11/2026' },
    alcool: { u: B + '/reglementation-liee-aux-risques/reglementation-de-lalcool-au-volant', d: '25/03/2026' },
    drogue: { u: B + '/reglementation-liee-aux-risques/reglementation-de-la-drogue-au-volant', d: '12/01/2026' },
    tel: { u: B + '/reglementation-liee-aux-risques/reglementation-du-telephone-au-volant', d: '27/11/2026' },
    ceinture: { u: B + '/sanctions-en-cas-de-non-port-de-la-ceinture-de-securite', d: '19/10/2021' },
    classes: { u: B + '/reglementation-liee-la-route/regles-de-circulation-et-infractions-routieres/infractions-et-classes-de-contraventions', d: '04/04/2022' },
    stat: { u: B + '/reglementation-liee-la-route/arret-et-stationnement', d: '20/09/2023' },
    prio: { u: B + '/reglementation-liee-la-route/intersections-et-priorites', d: '17/08/2026' },
    fuite: { u: B + '/delit-de-fuite-connaissez-vous-les-risques', d: '23/10/2025' },
    payer: { u: B + '/reglementation-liee-la-route/regles-de-circulation-et-infractions-routieres/payer-une-amende-consecutive-une-interpellation', d: '04/04/2022' },
  };
  // [catégorie, infraction, classe, amende (forfaitaire / minorée / majorée ou maximum), points, autres sanctions, source]
  const R = [
    ['Vitesse', 'Excès < 20 km/h (limite > 50 km/h)', '3ᵉ classe', '68 € / 45 € / 180 €', '1', '', 'radar'],
    ['Vitesse', 'Excès < 20 km/h (limite ≤ 50 km/h)', '4ᵉ classe', '135 € / 90 € / 375 €', '1', '', 'radar'],
    ['Vitesse', 'Excès de 20 à 29 km/h', '4ᵉ classe', '135 € / 90 € / 375 €', '2', '', 'radar'],
    ['Vitesse', 'Excès de 30 à 39 km/h', '4ᵉ classe', '135 € / 90 € / 375 €', '3', 'Suspension jusqu\'à 3 ans, stage', 'vitesse'],
    ['Vitesse', 'Excès de 40 à 49 km/h', '4ᵉ classe', '135 € / 90 € / 375 €', '4', 'Suspension jusqu\'à 3 ans, stage', 'vitesse'],
    ['Vitesse', 'Excès ≥ 50 km/h', 'Délit', 'Jusqu\'à 3 750 €', '6', 'Jusqu\'à 3 mois de prison, suspension ou annulation, confiscation, casier judiciaire', 'vitesse'],
    ['Alcool & drogues', 'Alcool 0,5 à 0,8 g/l (ou ≥ 0,2 g/l en probatoire)', '4ᵉ classe', '135 € (jusqu\'à 750 €)', '6', 'Suspension jusqu\'à 3 ans', 'alcool'],
    ['Alcool & drogues', 'Alcool ≥ 0,8 g/l', 'Délit', 'Jusqu\'à 4 500 €', '6', 'Jusqu\'à 3 ans de prison, annulation du permis, confiscation, EAD jusqu\'à 5 ans', 'alcool'],
    ['Alcool & drogues', 'Refus du dépistage d\'alcool', 'Délit', 'Comme alcool ≥ 0,8 g/l', '6', 'Mêmes peines que ≥ 0,8 g/l', 'alcool'],
    ['Alcool & drogues', 'Conduite après usage de stupéfiants', 'Délit', 'Jusqu\'à 9 000 €', '6', 'Jusqu\'à 3 ans de prison', 'drogue'],
    ['Alcool & drogues', 'Stupéfiants + alcool', 'Délit', 'Jusqu\'à 15 000 €', '6', 'Jusqu\'à 5 ans de prison', 'drogue'],
    ['Comportement', 'Téléphone tenu en main', '4ᵉ classe', '135 €', '3', 'Aussi à l\'arrêt sur une voie de circulation', 'tel'],
    ['Comportement', 'Ceinture non attachée (conducteur)', '4ᵉ classe', '135 € / 90 € / 375 €', '3', '', 'ceinture'],
    ['Comportement', 'Passager majeur non attaché', '4ᵉ classe', '135 € / 90 € / 375 €', '0', 'Payée par le passager', 'ceinture'],
    ['Comportement', 'Passager mineur non attaché', '4ᵉ classe', '135 €', '—', 'Payée par le conducteur', 'ceinture'],
    ['Circulation', 'Feu rouge ou STOP non respecté', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Refus de priorité', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'prio'],
    ['Circulation', 'Franchissement ou chevauchement de ligne continue', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Circulation sur la bande d\'arrêt d\'urgence', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Distance de sécurité non respectée', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Dépassement dangereux', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Circulation en sens interdit', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Circulation sans éclairage', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Circulation', 'Changement de direction sans clignotant', '2ᵉ classe', '35 € max. forfaitaire', 'n.p.', '', 'classes'],
    ['Papiers', 'Absence de visite technique (contrôle technique)', '4ᵉ classe', '135 € max. forfaitaire', '—', '', 'classes'],
    ['Papiers', 'Absence de certificat d\'immatriculation', '4ᵉ classe', '135 € max. forfaitaire', '—', '', 'classes'],
    ['Papiers', 'Absence d\'attestation d\'assurance', '2ᵉ classe', '35 € max. forfaitaire', '—', '', 'classes'],
    ['Papiers', 'Non-paiement d\'un péage', '2ᵉ classe', '35 € max. forfaitaire', '—', '', 'classes'],
    ['Stationnement', 'Non-respect des règles de stationnement', '1ʳᵉ classe', '11 € max. forfaitaire', '—', '', 'classes'],
    ['Stationnement', 'Arrêt ou stationnement dangereux', '4ᵉ classe', '135 € max. forfaitaire', 'n.p.', 'Fourrière possible', 'stat'],
    ['Stationnement', 'Stationnement abusif (> 7 jours)', '2ᵉ classe', '35 € max. forfaitaire', '—', 'Fourrière possible', 'stat'],
    ['Délits', 'Délit de fuite', 'Délit', 'Jusqu\'à 75 000 €', '6', '3 ans de prison, +100 % d\'assurance', 'fuite'],
  ];
  const CLASSES = [['1ʳᵉ classe', '11 €', '38 €'], ['2ᵉ classe', '35 €', '150 €'], ['3ᵉ classe', '68 €', '450 €'], ['4ᵉ classe', '135 €', '750 €'], ['5ᵉ classe', '—', '1 500 € (3 000 € en récidive)']];
  window.AMENDES = { SRC, R, CLASSES, fetched: '30/11/2026' };
})();
