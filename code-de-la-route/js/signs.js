/* Panneaux de signalisation dessinés en SVG (inspirés de la signalisation française) */
(function () {
  const R = '#d6001c', B = '#0055a4', Y = '#ffd200', W = '#fff', K = '#1a1a1a', G = '#2e8b3a';
  const wrap = (inner, vb = '0 0 100 100') =>
    `<svg class="sign" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;

  // Formes de base
  const triangle = (sym) => wrap(`<path d="M50 6 L95 88 Q96 92 92 92 H8 Q4 92 5 88 Z" fill="${R}"/><path d="M50 22 L82 81 H18 Z" fill="${W}"/><g transform="translate(0,8)">${sym}</g>`);
  const roundRed = (sym) => wrap(`<circle cx="50" cy="50" r="46" fill="${R}"/><circle cx="50" cy="50" r="35" fill="${W}"/>${sym}`);
  const roundBlue = (sym) => wrap(`<circle cx="50" cy="50" r="46" fill="${B}" stroke="${W}" stroke-width="2"/>${sym}`);
  const endSign = (sym) => wrap(`<circle cx="50" cy="50" r="46" fill="${W}" stroke="#999" stroke-width="2"/>${sym}<path d="M20 80 L80 20" stroke="${K}" stroke-width="5"/><path d="M26 86 L86 26" stroke="${K}" stroke-width="2"/><path d="M14 74 L74 14" stroke="${K}" stroke-width="2"/>`);
  const square = (sym, bg = B) => wrap(`<rect x="6" y="6" width="88" height="88" rx="8" fill="${bg}" stroke="${W}" stroke-width="2"/>${sym}`);
  const text = (t, size = 34, col = K, y = 62) => `<text x="50" y="${y}" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${col}">${t}</text>`;
  const car = (x, y, col = K, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 10 L4 2 Q5 0 8 0 H22 Q25 0 26 2 L30 10 V16 H0 Z" fill="${col}"/><circle cx="7" cy="17" r="3.5" fill="${col}"/><circle cx="23" cy="17" r="3.5" fill="${col}"/></g>`;
  const arrowUp = (col = W) => `<path d="M50 20 L68 42 H57 V80 H43 V42 H32 Z" fill="${col}"/>`;

  const S = {
    stop: wrap(`<path d="M30 4 H70 L96 30 V70 L70 96 H30 L4 70 V30 Z" fill="${R}" stroke="${W}" stroke-width="3"/>${text('STOP', 26, W, 59)}`),
    cedez: wrap(`<path d="M5 10 Q4 6 8 6 H92 Q96 6 95 10 L52 90 Q50 94 48 90 Z" fill="${R}"/><path d="M20 16 H80 L50 72 Z" fill="${W}"/>`),
    prioritaire: wrap(`<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="${W}" stroke="#999" stroke-width="2"/><rect x="29" y="29" width="42" height="42" transform="rotate(45 50 50)" fill="${Y}"/>`),
    finPrioritaire: wrap(`<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="${W}" stroke="#999" stroke-width="2"/><rect x="29" y="29" width="42" height="42" transform="rotate(45 50 50)" fill="${Y}"/><path d="M22 78 L78 22" stroke="${K}" stroke-width="6"/>`),
    intersectionPrioriteDroite: triangle(`<path d="M44 48 H56 M50 34 V72" stroke="${K}" stroke-width="7"/><path d="M38 48 H62" stroke="${K}" stroke-width="7"/>`),
    priorite: triangle(`<path d="M50 32 V74" stroke="${K}" stroke-width="9"/><path d="M38 52 H62" stroke="${K}" stroke-width="5"/>`),
    virageDroite: triangle(`<path d="M42 74 V54 Q42 44 52 44 H58" fill="none" stroke="${K}" stroke-width="7"/><path d="M56 36 L66 44 L56 52 Z" fill="${K}"/>`),
    virageGauche: triangle(`<path d="M58 74 V54 Q58 44 48 44 H42" fill="none" stroke="${K}" stroke-width="7"/><path d="M44 36 L34 44 L44 52 Z" fill="${K}"/>`),
    danger: triangle(`<rect x="46" y="34" width="8" height="26" rx="3" fill="${K}"/><circle cx="50" cy="68" r="4.5" fill="${K}"/>`),
    pietons: triangle(`<circle cx="50" cy="38" r="4" fill="${K}"/><path d="M50 43 L47 58 L41 72 M47 58 L55 72 M49 47 L40 54 M50 47 L59 54" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
    enfants: triangle(`<circle cx="42" cy="40" r="3.5" fill="${K}"/><circle cx="58" cy="44" r="3" fill="${K}"/><path d="M42 44 L40 58 L35 70 M40 58 L45 70 M58 47 L57 59 L53 70 M57 59 L61 70 M41 48 L57 50" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
    chaussee_glissante: triangle(`${car(36, 36, K, .9)}<path d="M36 66 Q42 58 46 66 T56 66 M50 72 Q56 64 60 72 T70 70" stroke="${K}" stroke-width="2.5" fill="none"/>`),
    passageNiveau: triangle(`<path d="M30 70 H70 M34 70 V50 H66 V70 M38 50 L50 40 L62 50" stroke="${K}" stroke-width="4" fill="none"/>`),
    passageNiveauSansBarriere: triangle(`<path d="M34 66 Q38 46 50 46 Q62 46 66 66 Z M40 56 H60" stroke="${K}" stroke-width="3" fill="${K}"/><circle cx="42" cy="70" r="4" fill="${K}"/><circle cx="58" cy="70" r="4" fill="${K}"/>`),
    retrecissement: triangle(`<path d="M38 74 V58 L44 46 V34 M62 74 V58 L56 46 V34" stroke="${K}" stroke-width="6" fill="none"/>`),
    feux: triangle(`<rect x="42" y="32" width="16" height="42" rx="4" fill="${K}"/><circle cx="50" cy="40" r="4.5" fill="${R}"/><circle cx="50" cy="53" r="4.5" fill="${Y}"/><circle cx="50" cy="66" r="4.5" fill="${G}"/>`),
    rondPoint: triangle(`<g fill="none" stroke="${K}" stroke-width="4"><path d="M50 36 A13 13 0 1 1 37 52"/><path d="M63 52 A13 13 0 0 1 44 64"/></g><path d="M48 31 L56 36 L48 41 Z M32 49 L37 56 L42 49 Z M47 59 L42 66 L50 68 Z" fill="${K}"/>`),
    animaux: triangle(`<path d="M34 64 L38 50 Q44 44 58 46 L64 40 L68 42 L64 50 L62 64 M40 56 L40 70 M58 56 L58 70" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
    descente: triangle(`<path d="M30 46 L70 72 H30 Z" fill="${K}"/>${text('10%', 13, K, 44)}`),
    cassis: triangle(`<path d="M30 66 H38 Q44 52 50 66 Q56 52 62 66 H70" stroke="${K}" stroke-width="5" fill="none"/>`),
    sensInterdit: wrap(`<circle cx="50" cy="50" r="46" fill="${R}"/><rect x="18" y="42" width="64" height="16" fill="${W}"/>`),
    interditCirculer: roundRed(''),
    limite50: roundRed(text('50', 36)),
    limite30: roundRed(text('30', 36)),
    limite70: roundRed(text('70', 36)),
    limite90: roundRed(text('90', 36)),
    limite110: roundRed(text('110', 28, K, 60)),
    limite130: roundRed(text('130', 28, K, 60)),
    interditDepasser: roundRed(`${car(22, 40, K, .9)}${car(52, 40, R, .9)}`),
    interditTournerGauche: roundRed(`<path d="M58 78 V50 Q58 40 48 40 H38" fill="none" stroke="${K}" stroke-width="7"/><path d="M40 30 L28 40 L40 50 Z" fill="${K}"/><path d="M22 78 L78 22" stroke="${R}" stroke-width="7"/>`),
    interditDemiTour: roundRed(`<path d="M40 78 V42 Q40 30 52 30 Q64 30 64 42 V56" fill="none" stroke="${K}" stroke-width="6"/><path d="M56 54 L64 66 L72 54 Z" fill="${K}"/><path d="M22 78 L78 22" stroke="${R}" stroke-width="7"/>`),
    stationnementInterdit: wrap(`<circle cx="50" cy="50" r="46" fill="${R}"/><circle cx="50" cy="50" r="35" fill="${B}"/><path d="M25 75 L75 25" stroke="${R}" stroke-width="9"/>`),
    arretInterdit: wrap(`<circle cx="50" cy="50" r="46" fill="${R}"/><circle cx="50" cy="50" r="35" fill="${B}"/><path d="M25 75 L75 25 M25 25 L75 75" stroke="${R}" stroke-width="9"/>`),
    interditKlaxon: roundRed(`<path d="M30 44 H40 L58 32 V68 L40 56 H30 Z" fill="${K}"/><path d="M22 78 L78 22" stroke="${R}" stroke-width="7"/>`),
    interditPoidsLourds: roundRed(`<rect x="24" y="38" width="36" height="22" fill="${K}"/><path d="M60 44 H70 L76 52 V60 H60 Z" fill="${K}"/><circle cx="34" cy="63" r="4" fill="${K}"/><circle cx="68" cy="63" r="4" fill="${K}"/>`),
    finLimite: endSign(text('50', 32, '#888')),
    finInterdictions: endSign(''),
    obligationDroite: roundBlue(`<path d="M30 70 V54 Q30 40 44 40 H60" fill="none" stroke="${W}" stroke-width="8"/><path d="M58 28 L74 40 L58 52 Z" fill="${W}"/>`),
    obligationToutDroit: roundBlue(arrowUp()),
    obligationContourner: roundBlue(`<path d="M30 30 L62 62" stroke="${W}" stroke-width="9"/><path d="M48 70 L70 70 L70 48 Z" fill="${W}"/>`),
    sensGiratoire: roundBlue(`<g fill="none" stroke="${W}" stroke-width="6"><path d="M50 26 A24 24 0 0 1 72 56"/><path d="M66 70 A24 24 0 0 1 30 66"/><path d="M27 52 A24 24 0 0 1 38 30"/></g><path d="M64 54 L72 66 L80 54 Z M34 74 L24 64 L22 76 Z M40 22 L46 34 L32 34 Z" fill="${W}"/>`),
    pisteCyclable: roundBlue(`<circle cx="32" cy="62" r="10" fill="none" stroke="${W}" stroke-width="4"/><circle cx="68" cy="62" r="10" fill="none" stroke="${W}" stroke-width="4"/><path d="M32 62 L44 42 H62 L68 62 M44 42 L52 62 L62 42 M42 36 H50" stroke="${W}" stroke-width="4" fill="none"/>`),
    vitesseMinimale: roundBlue(text('30', 36, W)),
    chainesNeige: roundBlue(`<g fill="none" stroke="${W}" stroke-width="5"><circle cx="50" cy="50" r="22"/><path d="M50 28 V72 M28 50 H72 M34 34 L66 66 M66 34 L34 66" stroke-width="3"/></g>`),
    parking: square(text('P', 62, W, 72)),
    autoroute: square(`<path d="M30 84 L44 30 M70 84 L56 30" stroke="${W}" stroke-width="5"/><path d="M50 84 V72 M50 62 V52 M50 42 V34" stroke="${W}" stroke-width="3"/><path d="M28 28 H72 M38 28 V20 M62 28 V20 M30 20 H70" stroke="${W}" stroke-width="4"/>`),
    finAutoroute: square(`<path d="M30 84 L44 30 M70 84 L56 30" stroke="${W}" stroke-width="5"/><path d="M28 28 H72" stroke="${W}" stroke-width="4"/><path d="M18 88 L84 14" stroke="${R}" stroke-width="7"/>`),
    sensUnique: square(`<rect x="14" y="36" width="72" height="28" fill="${W}"/><path d="M22 50 H66" stroke="${B}" stroke-width="7"/><path d="M62 42 L76 50 L62 58 Z" fill="${B}"/>`),
    impasse: square(`<rect x="40" y="30" width="20" height="56" fill="${W}"/><rect x="24" y="16" width="52" height="16" fill="${R}"/>`),
    zone30: wrap(`<rect x="4" y="10" width="92" height="80" rx="6" fill="${W}" stroke="#888" stroke-width="2"/><circle cx="50" cy="44" r="24" fill="${R}"/><circle cx="50" cy="44" r="18" fill="${W}"/>${text('30', 20, K, 51)}${text('ZONE', 14, K, 84)}`),
    zoneRencontre: square(`<circle cx="30" cy="34" r="5" fill="${W}"/><path d="M30 40 V58 L24 72 M30 58 L36 72 M30 44 L22 52" stroke="${W}" stroke-width="4" fill="none"/>${car(48, 54, W, 1)}${text('20', 18, W, 34)}`),
    agglo: wrap(`<rect x="4" y="22" width="92" height="56" fill="${W}" stroke="${R}" stroke-width="6"/>${text('VILLE', 24, K, 58)}`),
    finAgglo: wrap(`<rect x="4" y="22" width="92" height="56" fill="${W}" stroke="${R}" stroke-width="6"/>${text('VILLE', 24, K, 58)}<path d="M10 72 L90 28" stroke="${R}" stroke-width="5"/>`),
    passagePietonIndication: square(`<path d="M50 14 L86 86 H14 Z" fill="${W}"/><circle cx="50" cy="44" r="4" fill="${K}"/><path d="M50 49 L47 62 L41 74 M47 62 L55 74 M49 52 L40 58 M50 52 L58 58" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M30 80 H70" stroke="${K}" stroke-width="3" stroke-dasharray="5 3"/>`),
    hopital: square(`<rect x="22" y="22" width="56" height="56" fill="${W}"/><text x="50" y="65" font-family="Arial" font-weight="700" font-size="38" text-anchor="middle" fill="${R}">H</text>`),
    voieVerte: square(`<circle cx="50" cy="34" r="6" fill="${W}"/><path d="M50 42 V60 L42 76 M50 60 L58 76" stroke="${W}" stroke-width="5" fill="none"/>`, G),
    feuRouge: wrap(`<rect x="30" y="4" width="40" height="92" rx="8" fill="${K}"/><circle cx="50" cy="22" r="11" fill="${R}"/><circle cx="50" cy="50" r="11" fill="#444"/><circle cx="50" cy="78" r="11" fill="#444"/>`),
    feuOrange: wrap(`<rect x="30" y="4" width="40" height="92" rx="8" fill="${K}"/><circle cx="50" cy="22" r="11" fill="#444"/><circle cx="50" cy="50" r="11" fill="#ffa000"/><circle cx="50" cy="78" r="11" fill="#444"/>`),
    feuOrangeClignotant: wrap(`<rect x="30" y="20" width="40" height="60" rx="8" fill="${K}"/><circle cx="50" cy="50" r="13" fill="#ffa000"><animate attributeName="opacity" values="1;0.15;1" dur="1s" repeatCount="indefinite"/></circle>`),
    ligneContinue: wrap(`<rect x="0" y="0" width="100" height="100" fill="#555"/><rect x="47" y="0" width="6" height="100" fill="${W}"/>${car(14, 50, '#e8e8e8', 1)}`),
    ligneDiscontinue: wrap(`<rect x="0" y="0" width="100" height="100" fill="#555"/><path d="M50 0 V100" stroke="${W}" stroke-width="6" stroke-dasharray="16 12"/>${car(14, 50, '#e8e8e8', 1)}`),
    ligneMixte: wrap(`<rect x="0" y="0" width="100" height="100" fill="#555"/><rect x="44" y="0" width="5" height="100" fill="${W}"/><path d="M55 0 V100" stroke="${W}" stroke-width="5" stroke-dasharray="16 12"/>${car(64, 50, '#e8e8e8', 1)}`),
    ligneEffet: wrap(`<rect x="0" y="0" width="100" height="100" fill="#555"/><path d="M50 0 V100" stroke="${W}" stroke-width="6" stroke-dasharray="36 10"/>`),
    feuxCroisement: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M42 30 Q22 30 22 50 Q22 70 42 70 Z" fill="${G}"/><path d="M48 34 L76 42 M48 46 L76 54 M48 58 L76 66" stroke="${G}" stroke-width="5" stroke-linecap="round"/>`),
    feuxRoute: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M58 30 Q78 30 78 50 Q78 70 58 70 Z" fill="${B}"/><path d="M22 36 H50 M22 50 H50 M22 64 H50" stroke="${B}" stroke-width="5" stroke-linecap="round"/>`),
    antibrouillardArriere: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M58 30 Q78 30 78 50 Q78 70 58 70 Z" fill="#ffa000"/><path d="M22 36 H50 M22 50 H50 M22 64 H50" stroke="#ffa000" stroke-width="5" stroke-linecap="round"/><path d="M38 28 Q32 50 38 72" stroke="#ffa000" stroke-width="4" fill="none"/>`),
    voyantHuile: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M18 46 H30 L40 40 H62 L80 34 L64 60 H34 Q30 60 30 56 V52 H18 Z" fill="${R}"/><path d="M84 46 Q86 52 84 54 Q82 52 84 46" fill="${R}"/>`),
    voyantTemperature: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><rect x="45" y="18" width="10" height="42" rx="5" fill="${R}"/><circle cx="50" cy="64" r="10" fill="${R}"/><path d="M58 28 H68 M58 38 H68 M58 48 H68 M24 78 Q32 72 40 78 T56 78 T72 78" stroke="${R}" stroke-width="3" fill="none"/>`),
    voyantBatterie: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><rect x="20" y="34" width="60" height="40" fill="${R}"/><rect x="28" y="26" width="10" height="8" fill="${R}"/><rect x="62" y="26" width="10" height="8" fill="${R}"/><path d="M28 54 H40 M34 48 V60 M60 54 H72" stroke="#1b1b1b" stroke-width="4"/>`),
    voyantFrein: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><circle cx="50" cy="50" r="20" fill="none" stroke="${R}" stroke-width="5"/><path d="M24 30 Q16 50 24 70 M76 30 Q84 50 76 70" fill="none" stroke="${R}" stroke-width="5"/>${text('!', 28, R, 60)}`),
    gilet: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#eef"/><path d="M30 20 L40 20 Q50 32 60 20 L70 20 L80 40 L72 44 V82 H28 V44 L20 40 Z" fill="#c8ff00" stroke="${K}" stroke-width="2"/><path d="M28 56 H72 M28 68 H72" stroke="#ccc" stroke-width="5"/>`),
    triangleSignalisation: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#eef"/><path d="M50 14 L88 82 H12 Z" fill="${R}"/><path d="M50 32 L74 74 H26 Z" fill="#eef"/>`),

    travaux: triangle(`<path d="M36 74 L46 52 M46 52 L56 60 L60 74 M44 44 L58 50" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="44" cy="38" r="4" fill="${K}"/><path d="M60 74 H72 L66 64 Z" fill="${K}"/>`),
    tramway: triangle(`<rect x="36" y="40" width="28" height="26" rx="4" fill="${K}"/><rect x="40" y="44" width="20" height="9" fill="${W}"/><path d="M50 40 V32 M42 32 H58" stroke="${K}" stroke-width="3"/><path d="M38 72 H62" stroke="${K}" stroke-width="3"/>`),
    ventLateral: triangle(`<path d="M34 66 Q46 52 40 40 M40 40 L48 46 M40 40 L38 50" stroke="${K}" stroke-width="4" fill="none"/><path d="M50 70 L64 46 L66 70 Z" fill="${K}"/>`),
    chuteePierres: triangle(`<path d="M30 74 L46 38 L70 74 Z" fill="${K}"/><circle cx="62" cy="48" r="4" fill="${K}"/><circle cx="66" cy="58" r="3" fill="${K}"/>`),
    croisementTram: wrap(`<rect x="4" y="4" width="92" height="92" fill="${W}" stroke="${K}" stroke-width="3"/><rect x="34" y="20" width="32" height="40" rx="4" fill="${K}"/><rect x="38" y="26" width="24" height="12" fill="${W}"/>${text('TRAM', 16, K, 84)}`),
    hauteurLimitee: roundRed(`<path d="M50 22 L42 32 H58 Z M50 78 L42 68 H58 Z" fill="${K}"/>${text('3,5m', 20, K, 57)}`),
    poidsLimite: roundRed(text('5,5t', 24, K, 59)),
    tunnel: square(`<path d="M18 82 V52 Q18 24 50 24 Q82 24 82 52 V82 H66 V56 Q66 40 50 40 Q34 40 34 56 V82 Z" fill="${W}"/>`),
    voieBus: square(`<rect x="22" y="28" width="56" height="38" rx="6" fill="${W}"/><rect x="28" y="34" width="44" height="14" fill="${B}"/><circle cx="34" cy="70" r="5" fill="${W}"/><circle cx="66" cy="70" r="5" fill="${W}"/>${text('BUS', 13, W, 88)}`),
    zoneBleue: wrap(`<rect x="4" y="10" width="92" height="80" rx="6" fill="${W}" stroke="#888" stroke-width="2"/><circle cx="50" cy="42" r="22" fill="${R}"/><circle cx="50" cy="42" r="16" fill="${B}"/><path d="M36 56 L64 28" stroke="${R}" stroke-width="6"/>${text('ZONE BLEUE', 11, B, 82)}`),
    cedezCycliste: wrap(`<path d="M10 14 Q8 8 14 8 H86 Q92 8 90 14 L52 82 Q50 86 48 82 Z" fill="${W}" stroke="${R}" stroke-width="5"/><circle cx="38" cy="36" r="7" fill="none" stroke="${K}" stroke-width="2.5"/><circle cx="62" cy="36" r="7" fill="none" stroke="${K}" stroke-width="2.5"/><path d="M38 36 L46 26 H58 L62 36 M46 26 L50 36 L58 26" stroke="${K}" stroke-width="2.5" fill="none"/><path d="M42 56 H58 M52 50 L58 56 L52 62" stroke="${G}" stroke-width="3.5" fill="none"/>`),
    peage: square(`<rect x="18" y="40" width="64" height="40" fill="${W}"/><path d="M18 40 L50 20 L82 40" fill="${W}"/>${text('PÉAGE', 13, B, 66)}`),
    vitesseConseillee: square(text('70', 40, W, 64)),
    feuJauneClignotantPN: wrap(`<rect x="6" y="20" width="88" height="60" rx="10" fill="${K}"/><circle cx="30" cy="50" r="13" fill="${R}"><animate attributeName="opacity" values="1;0.15;1" dur="1s" repeatCount="indefinite"/></circle><circle cx="70" cy="50" r="13" fill="${R}"><animate attributeName="opacity" values="0.15;1;0.15" dur="1s" repeatCount="indefinite"/></circle>`),
    voyantMoteur: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M22 40 H34 V32 H56 V40 H66 L72 34 H80 V66 H72 L66 60 H60 L54 68 H34 V56 H22 Z" fill="#ffa000"/>`),
    voyantAirbag: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><circle cx="40" cy="28" r="7" fill="${R}"/><path d="M36 38 L32 62 H48 L56 78" stroke="${R}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="66" cy="50" r="14" fill="${R}"/>`),
    voyantPression: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M24 34 Q20 50 26 70 H74 Q80 50 76 34" fill="none" stroke="#ffa000" stroke-width="5"/><path d="M28 78 H72" stroke="#ffa000" stroke-width="4" stroke-dasharray="6 4"/>${text('!', 26, '#ffa000', 62)}`),
    feuxDetresse: wrap(`<rect x="6" y="6" width="88" height="88" rx="14" fill="#1b1b1b"/><path d="M50 20 L82 76 H18 Z" fill="none" stroke="${R}" stroke-width="6"/><path d="M50 38 L66 66 H34 Z" fill="none" stroke="${R}" stroke-width="5"/>`),
  };

  window.SIGNS = S;
  window.renderSign = (key) => S[key] || '';
})();
