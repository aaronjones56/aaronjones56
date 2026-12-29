export type Artist = { name: string; headliner?: boolean };
export const DAYS: { key: string; label: string; date: string; artists: Artist[] }[] = [
  {
    key: 'fri',
    label: 'Vendredi',
    date: '4 juin',
    artists: [
      { name: 'Caravan Palace', headliner: true },
      { name: 'Michel Hubert' },
      { name: 'Graines de Sel' },
      { name: 'Toscane' },
      { name: "La Band'à JAQ" },
    ],
  },
  {
    key: 'sat',
    label: 'Samedi',
    date: '5 juin',
    artists: [
      { name: 'Patrick Sébastien', headliner: true },
      { name: 'Zouk Machine', headliner: true },
      { name: 'Nâdiya', headliner: true },
      { name: 'Colonel Reyel' },
      { name: 'Helmut Fritz' },
      { name: 'Sloane' },
      { name: 'Tribal King' },
      { name: 'DJ Matafan' },
      { name: 'DJ Fou' },
      { name: 'Illico Pesto' },
      { name: "La Band'à JAQ" },
    ],
  },
];

export const TICKETS = [
  { label: 'Pass 2 jours', price: '64 €', note: 'Vendredi + samedi · camping gratuit inclus', star: true },
  { label: 'Pass 1 jour', price: '33 €', note: 'Vendredi ou samedi · camping gratuit inclus' },
  { label: 'Pass Ado 11–15 ans · 2 jours', price: '30 €', note: 'Sur justificatif à l’entrée' },
  { label: 'Pass Ado 11–15 ans · 1 jour', price: '16 €', note: 'Sur justificatif à l’entrée' },
  { label: 'Pass Enfant 0–10 ans', price: 'Gratuit', note: 'Sur justificatif à l’entrée' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Horaires', a: 'Ouverture des portes à 16h45 les deux jours, fermeture du site à 2h30. Les entrées ferment à minuit : au-delà, plus aucune entrée possible, même avec un pass valide.' },
  { q: 'Où ?', a: 'Stade de Kéroza, Le Faouët (56320), Morbihan — à environ 45 min de Lorient et de Quimper. Des parkings sont prévus sur place.' },
  { q: 'Camping', a: 'Gratuit pour tout détenteur d’un pass 1 ou 2 jours. Ouvert du 4 juin à 12h au 6 juin à midi. Pas de réservation : présentez-vous avec votre pass.' },
  { q: 'Paiement sur place', a: 'Cashless uniquement sur les stands. 1 € de frais d’activation au premier rechargement.' },
  { q: 'Objets interdits', a: 'Boissons et récipients, pyrotechnie et fumigènes, armes, outils, casques, hampes rigides, drones, banderoles, pointeurs laser, appareils photo (sauf presse), bouteilles de gaz, parapluies, mégaphones, instruments de musique, aérosols, rasoirs, parfums, perches à selfie, objets encombrants. Pas de consigne, fouille des sacs systématique.' },
  { q: 'Animaux', a: 'Non admis, sauf chiens guides d’aveugle.' },
  { q: 'Sortie', a: 'Toute sortie est définitive : impossible de revenir sur le site, même avec son pass.' },
  { q: 'Objets perdus', a: 'Déposés au stand Jeunesse. Après le festival, écrivez à l’organisation.' },
  { q: 'Je ne me sens pas en sécurité', a: 'Alertez immédiatement un agent de sûreté ou l’équipe du festival. Le festival lutte contre le harcèlement sexiste : victime ou témoin, sollicitez-nous.' },
  { q: 'Report ou annulation', a: 'Vous serez informés dès la décision prise, avec les modalités d’échange ou de remboursement.' },
];

export const LINKS = {
  site: 'https://www.festival-festicoat-bzh.com/',
  billetterie: 'https://www.festival-festicoat-bzh.com/billetterie/',
  cashless: 'https://www.festival-festicoat-bzh.com/cashless/',
  facebook: 'https://www.facebook.com/profile.php?id=100077574616278',
  instagram: 'https://www.instagram.com/festi_coat/',
  maps: 'https://www.google.com/maps/search/?api=1&query=Stade+de+K%C3%A9roza+Le+Fa%C3%B4uet',
};

export const CASHLESS_STEPS = [
  ['Je récupère', 'Ton bracelet nominatif t’est remis gratuitement à l’entrée avec ton billet.'],
  ['Je recharge', 'En ligne depuis ton téléphone (conseillé, pas de file) ou aux points de rechargement : CB et espèces.'],
  ['Je consomme', 'Pose le bracelet sur le terminal : débité en une seconde, sans code.'],
  ['Je me fais rembourser', 'Demande en ligne après le festival, depuis ton compte, avant la date limite communiquée.'],
];
