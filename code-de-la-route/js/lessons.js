/* Fiches de cours par thème. {sign:key} est remplacé par le panneau SVG. */
window.LESSONS = {
  C: [
    { title: 'Les familles de panneaux', body: `
<p>La forme et la couleur d'un panneau indiquent sa fonction :</p>
<div class="sign-grid">
<figure>{sign:danger}<figcaption><b>Danger</b> — triangle rouge, placé 150 m avant (50 m en ville).</figcaption></figure>
<figure>{sign:limite50}<figcaption><b>Interdiction</b> — rond bordé de rouge.</figcaption></figure>
<figure>{sign:obligationToutDroit}<figcaption><b>Obligation</b> — rond bleu.</figcaption></figure>
<figure>{sign:finInterdictions}<figcaption><b>Fin d'interdiction</b> — rond blanc barré.</figcaption></figure>
<figure>{sign:parking}<figcaption><b>Indication</b> — carré ou rectangle bleu.</figcaption></figure>
<figure>{sign:agglo}<figcaption><b>Entrée d'agglomération</b> — 50 km/h.</figcaption></figure>
</div>` },
    { title: 'Les règles de priorité', body: `
<div class="sign-grid">
<figure>{sign:stop}<figcaption><b>STOP</b> : arrêt absolu, puis cédez le passage.</figcaption></figure>
<figure>{sign:cedez}<figcaption><b>Cédez le passage</b> : arrêt seulement si nécessaire.</figcaption></figure>
<figure>{sign:intersectionPrioriteDroite}<figcaption><b>Priorité à droite</b> à la prochaine intersection.</figcaption></figure>
<figure>{sign:priorite}<figcaption><b>Intersection</b> où je suis prioritaire.</figcaption></figure>
<figure>{sign:prioritaire}<figcaption><b>Route prioritaire</b> jusqu'au panneau de fin.</figcaption></figure>
<figure>{sign:finPrioritaire}<figcaption><b>Fin</b> de route prioritaire.</figcaption></figure>
</div>
<p class="tip">💡 En l'absence de signalisation, la <b>priorité à droite</b> s'applique. Les injonctions d'un agent priment sur tout.</p>` },
    { title: 'Les vitesses maximales', body: `
<table class="tbl"><thead><tr><th>Route</th><th>Temps sec</th><th>Pluie</th><th>Probatoire</th></tr></thead><tbody>
<tr><td>Autoroute</td><td>130</td><td>110</td><td>110</td></tr>
<tr><td>Route à 2×2 voies avec séparateur</td><td>110</td><td>100</td><td>100</td></tr>
<tr><td>Route bidirectionnelle</td><td>80 (ou 90 selon département)</td><td>80</td><td>80</td></tr>
<tr><td>Agglomération</td><td>50</td><td>50</td><td>50</td></tr>
</tbody></table>
<p>Visibilité &lt; 50 m : <b>50 km/h partout</b>.</p>` },
    { title: 'Feux et marquages', body: `
<div class="sign-grid">
<figure>{sign:feuOrange}<figcaption>Orange fixe : arrêt, sauf si dangereux.</figcaption></figure>
<figure>{sign:feuOrangeClignotant}<figcaption>Orange clignotant : prudence.</figcaption></figure>
<figure>{sign:ligneContinue}<figcaption>Ligne continue : ni franchir ni chevaucher.</figcaption></figure>
<figure>{sign:ligneDiscontinue}<figcaption>Ligne discontinue : franchissable.</figcaption></figure>
<figure>{sign:ligneMixte}<figcaption>Ligne mixte : je respecte celle de mon côté.</figcaption></figure>
<figure>{sign:ligneEffet}<figcaption>Ligne de dissuasion (traits longs) : annonce une ligne continue.</figcaption></figure>
</div>` },
    { title: 'Arrêt et stationnement', body: `
<div class="sign-grid">
<figure>{sign:stationnementInterdit}<figcaption>Stationnement interdit (arrêt permis).</figcaption></figure>
<figure>{sign:arretInterdit}<figcaption>Arrêt et stationnement interdits.</figcaption></figure>
</div>
<ul><li><b>Arrêt</b> : immobilisation momentanée, conducteur au volant ou à proximité.</li>
<li><b>Stationnement</b> : au-delà, conducteur absent.</li>
<li><b>Très gênant (135 €)</b> : trottoir, piste cyclable, passage piéton et 5 m avant, place handicapé, arrêt de bus.</li></ul>` },
  ],
  D: [
    { title: 'Alcool', body: `
<table class="tbl"><thead><tr><th></th><th>Sang</th><th>Air expiré</th></tr></thead><tbody>
<tr><td>Limite générale</td><td>0,5 g/l</td><td>0,25 mg/l</td></tr>
<tr><td>Permis probatoire / transport en commun</td><td>0,2 g/l</td><td>0,1 mg/l</td></tr>
<tr><td>Délit</td><td>≥ 0,8 g/l</td><td>≥ 0,4 mg/l</td></tr></tbody></table>
<p>Contravention : 135 €, 6 points. Délit (≥ 0,8 g/l) : jusqu'à 4 500 €, 3 ans de prison, 6 points, annulation possible du permis. Un verre standard ≈ 0,20 à 0,25 g/l ; l'élimination est d'environ 0,10–0,15 g/l par heure.</p>` },
    { title: 'Drogues et médicaments', body: `
<p>Conduite après usage de stupéfiants : <b>délit</b>, jusqu'à 9 000 € et 3 ans de prison, 6 points. Avec de l'alcool : 15 000 € et 5 ans.</p>
<ul><li>🟡 Niveau 1 : soyez prudent</li><li>🟠 Niveau 2 : soyez très prudent, avis médical</li><li>🔴 Niveau 3 : ne pas conduire</li></ul>` },
    { title: 'Perception, fatigue et distractions', body: `
<ul><li>Temps de réaction ≈ <b>1 s</b> (distance = dizaine × 3).</li>
<li>Champ visuel : 180° à l'arrêt, ~30° à 130 km/h.</li>
<li>Pause conseillée toutes les <b>2 heures</b>.</li>
<li>Téléphone tenu en main, oreillettes : 135 € et 3 points.</li></ul>` },
    { title: 'Permis à points', body: `
<ul><li>Permis plein : <b>12 points</b>. Probatoire : 6 points au départ.</li>
<li>+2 points/an pendant 3 ans (ou +3/an pendant 2 ans en AAC).</li>
<li>Stage volontaire : jusqu'à +4 points (une fois par an).</li>
<li>Solde nul : permis invalidé, 6 mois avant de le repasser.</li></ul>` },
  ],
  R: [
    { title: 'Panneaux de danger', body: `
<div class="sign-grid">
<figure>{sign:virageDroite}<figcaption>Virage à droite</figcaption></figure>
<figure>{sign:virageGauche}<figcaption>Virage à gauche</figcaption></figure>
<figure>{sign:chaussee_glissante}<figcaption>Chaussée glissante</figcaption></figure>
<figure>{sign:retrecissement}<figcaption>Chaussée rétrécie</figcaption></figure>
<figure>{sign:descente}<figcaption>Descente dangereuse</figcaption></figure>
<figure>{sign:cassis}<figcaption>Cassis / dos-d'âne</figcaption></figure>
<figure>{sign:passageNiveau}<figcaption>Passage à niveau avec barrières</figcaption></figure>
<figure>{sign:feux}<figcaption>Feux tricolores</figcaption></figure>
<figure>{sign:rondPoint}<figcaption>Carrefour giratoire</figcaption></figure>
</div>` },
    { title: 'Distances', body: `
<p><b>Distance d'arrêt</b> = distance de réaction + distance de freinage.</p>
<table class="tbl"><thead><tr><th>Vitesse</th><th>Réaction (1 s)</th><th>Arrêt sur sol sec ≈ (dizaine)²</th></tr></thead><tbody>
<tr><td>50 km/h</td><td>15 m</td><td>25 m</td></tr><tr><td>90 km/h</td><td>27 m</td><td>81 m</td></tr><tr><td>130 km/h</td><td>39 m</td><td>169 m</td></tr></tbody></table>
<p>Sur sol mouillé, la distance de freinage est environ ×1,5. Distance de sécurité : <b>2 secondes</b> minimum (2 traits de BAU sur autoroute).</p>` },
    { title: 'Autoroute', body: `
<div class="sign-grid"><figure>{sign:autoroute}<figcaption>Début d'autoroute</figcaption></figure><figure>{sign:finAutoroute}<figcaption>Fin d'autoroute</figcaption></figure></div>
<ul><li>Interdite aux piétons, cycles, cyclomoteurs, véhicules lents.</li>
<li>Marche arrière, demi-tour et arrêt hors nécessité interdits.</li>
<li>Insertion : j'accélère sur la voie d'insertion et je cède le passage.</li>
<li>Bornes d'appel d'urgence tous les 2 km.</li></ul>` },
    { title: 'Conduite de nuit et par mauvais temps', body: `
<ul><li>Feux de croisement dans les tunnels, même de jour.</li>
<li>Brouillard : croisement + antibrouillards avant ; antibrouillard arrière seulement par brouillard ou neige.</li>
<li>Aquaplaning : lever le pied, tenir le volant, ne pas freiner brusquement.</li></ul>` },
  ],
  U: [
    { title: 'Usagers vulnérables', body: `
<div class="sign-grid"><figure>{sign:pietons}<figcaption>Passage piéton</figcaption></figure><figure>{sign:enfants}<figcaption>Enfants</figcaption></figure><figure>{sign:pisteCyclable}<figcaption>Piste cyclable obligatoire</figcaption></figure><figure>{sign:zoneRencontre}<figcaption>Zone de rencontre (20 km/h)</figcaption></figure><figure>{sign:zone30}<figcaption>Zone 30</figcaption></figure><figure>{sign:voieVerte}<figcaption>Voie verte</figcaption></figure></div>
<ul><li>Piéton engagé ou manifestant l'intention de traverser : je cède le passage (6 points).</li>
<li>Dépassement d'un cycliste : <b>1 m</b> en ville, <b>1,5 m</b> hors agglomération.</li>
<li>Piéton à canne blanche : prioritaire en toutes circonstances.</li></ul>` },
    { title: 'Poids lourds et véhicules prioritaires', body: `
<ul><li>Les poids lourds ont des <b>angles morts</b> très étendus : si je ne vois pas le chauffeur dans son rétroviseur, il ne me voit pas.</li>
<li>Véhicules prioritaires (pompiers, SAMU, police) avec feux bleus + sirène : je facilite leur passage.</li></ul>` },
  ],
  N: [
    { title: 'Documents et contrôles', body: `
<ul><li>Permis de conduire + certificat d'immatriculation à présenter.</li>
<li>Assurance responsabilité civile obligatoire (vérifiée via le FVA).</li>
<li>Contrôle technique : avant les 4 ans, puis tous les 2 ans. Contre-visite sous 2 mois.</li>
<li>Changement d'adresse : 1 mois.</li></ul>` },
    { title: 'Principales sanctions', body: `
<table class="tbl"><thead><tr><th>Infraction</th><th>Points</th><th>Amende</th></tr></thead><tbody>
<tr><td>Excès &lt; 20 km/h</td><td>1</td><td>68 € / 135 € en ville</td></tr>
<tr><td>Excès 20–30 km/h</td><td>2</td><td>135 €</td></tr>
<tr><td>Excès 30–40 km/h</td><td>3</td><td>135 €</td></tr>
<tr><td>Excès 40–50 km/h</td><td>4</td><td>135 €</td></tr>
<tr><td>Excès ≥ 50 km/h (délit)</td><td>6</td><td>jusqu'à 3 750 €</td></tr>
<tr><td>Feu rouge / STOP</td><td>4</td><td>135 €</td></tr>
<tr><td>Ceinture, téléphone</td><td>3</td><td>135 €</td></tr>
<tr><td>Refus de priorité piéton</td><td>6</td><td>135 €</td></tr>
<tr><td>Alcool (délit), stupéfiants, délit de fuite</td><td>6</td><td>4 500 € à 75 000 €</td></tr></tbody></table>` },
  ],
  P: [
    { title: 'Protéger – Alerter – Secourir', body: `
<ol><li><b>Protéger</b> : feux de détresse, gilet enfilé avant de sortir, triangle à 30 m au moins, couper le contact des véhicules accidentés.</li>
<li><b>Alerter</b> : 15 (SAMU), 17 (police), 18 (pompiers), 112 (européen), 114 (sourds). Donner lieu, nature, nombre de victimes, risques.</li>
<li><b>Secourir</b> : ne pas déplacer sauf danger vital, ne pas donner à boire, couvrir la victime.</li></ol>
<div class="sign-grid"><figure>{sign:gilet}<figcaption>Gilet</figcaption></figure><figure>{sign:triangleSignalisation}<figcaption>Triangle</figcaption></figure></div>` },
    { title: 'Les gestes', body: `
<ul><li><b>Hémorragie</b> : compression directe de la plaie.</li>
<li><b>Inconscient qui respire</b> : PLS.</li>
<li><b>Ne respire pas</b> : massage cardiaque (100–120/min) + défibrillateur.</li>
<li><b>Motard</b> : ne jamais retirer le casque.</li></ul>` },
  ],
  A: [
    { title: 'Installation au poste de conduite', body: `
<ul><li>Siège : jambes légèrement fléchies pédale enfoncée ; poignets sur le haut du volant bras tendus.</li>
<li>Appui-tête : haut au niveau du sommet du crâne.</li>
<li>Mains à 9h15.</li>
<li>Rétroviseurs réglés avant de partir.</li></ul>` },
    { title: 'Quitter le véhicule', body: `
<ul><li>Moteur coupé, frein serré, rapport engagé, roues braquées vers le trottoir en pente.</li>
<li>Ouverture « à la hollandaise » : main opposée à la portière pour voir les cyclistes.</li>
<li>Ne jamais laisser la clé ni un enfant seul dans le véhicule.</li></ul>` },
  ],
  M: [
    { title: 'Les voyants', body: `
<div class="sign-grid"><figure>{sign:feuxCroisement}<figcaption>Feux de croisement</figcaption></figure><figure>{sign:feuxRoute}<figcaption>Feux de route</figcaption></figure><figure>{sign:antibrouillardArriere}<figcaption>Antibrouillard arrière</figcaption></figure><figure>{sign:voyantHuile}<figcaption>Pression d'huile — STOP</figcaption></figure><figure>{sign:voyantTemperature}<figcaption>Température — STOP</figcaption></figure><figure>{sign:voyantBatterie}<figcaption>Charge batterie</figcaption></figure><figure>{sign:voyantFrein}<figcaption>Freinage</figcaption></figure></div>
<p>🔴 Rouge = arrêt immédiat · 🟠 Orange = anomalie, à vérifier · 🟢🔵 Vert/bleu = fonctionnement.</p>` },
    { title: 'Pneus et éclairage', body: `
<ul><li>Profondeur minimale : <b>1,6 mm</b>. Pression vérifiée à froid, une fois par mois.</li>
<li>Feux de croisement ≈ 30 m ; feux de route ≥ 100 m.</li>
<li>ABS : garder la direction au freinage. ESP : corrige la trajectoire.</li></ul>` },
  ],
  S: [
    { title: 'Ceinture et enfants', body: `
<ul><li>Ceinture obligatoire à toutes les places ; le conducteur répond des mineurs.</li>
<li>Système de retenue adapté jusqu'à 10 ans.</li>
<li>Bébé à l'avant : seulement dos à la route, airbag désactivé.</li>
<li>Choc à 50 km/h = chute de 3 étages.</li></ul>` },
    { title: 'Chargement et remorque', body: `
<ul><li>Objets lourds au fond du coffre, arrimés.</li>
<li>Remorque ≤ 750 kg : permis B. Ensemble ≤ 4 250 kg : B96. Au-delà : BE.</li></ul>` },
  ],
  E: [
    { title: 'Éco-conduite', body: `
<ul><li>Monter les rapports tôt : 2 000 tr/min (diesel), 2 500 tr/min (essence).</li>
<li>Anticiper, utiliser le frein moteur, couper le moteur à l'arrêt prolongé.</li>
<li>Pression des pneus correcte, coffre de toit retiré, climatisation modérée.</li>
<li>Conduite nerveuse : jusqu'à +40 % de consommation.</li></ul>` },
    { title: 'Pollution et bruit', body: `
<ul><li>CO₂ proportionnel à la consommation.</li><li>ZFE et vignette Crit'Air.</li><li>Klaxon interdit en ville sauf danger immédiat.</li></ul>
<div class="sign-grid"><figure>{sign:interditKlaxon}<figcaption>Signaux sonores interdits</figcaption></figure></div>` },
  ],
};
