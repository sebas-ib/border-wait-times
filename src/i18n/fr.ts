import type { Words } from "./words";

export const fr: Words = {
  language: "Langue",
  appTitle: "Temps d'attente à la frontière",
  crossingTitle: "Poste frontalier",

  title: "Temps d'attente à la frontière",
  border: "Frontière",
  from: { mexico: "Du Mexique", canada: "Du Canada" },
  intoUsa: {
    mexico: "Du Mexique vers les États-Unis",
    canada: "Du Canada vers les États-Unis",
  },
  howCrossing: "Votre moyen de passage",
  modes: { car: "Voiture", walk: "À pied", truck: "Camion" },
  search: "Chercher un poste ou un État",
  checked: (age) => `D'ouest en est. Vérifié ${age}.`,
  notRefreshed: (age) =>
    `Actualisation impossible. Dernière vérification\u00a0: ${age}.`,
  noMatch: "Aucun poste ne correspond.",
  silent: "Aucun relevé en ce moment",
  otherCrossings: "Autres postes",
  regions: {
    California: "Californie",
    "New Mexico": "Nouveau-Mexique",
    "North Dakota": "Dakota du Nord",
  },
  stopHint: "Affiche toutes les voies et les attentes moyennes",
  longest: "La plus longue file",
  only: (lane) => `${lane} seulement`,
  oldReport: "Relevé ancien",
  old: (age) => `Ancien\u00a0: ${age}`,

  loading: "Chargement des temps d'attente",
  loadFailed:
    "Impossible de charger les temps d'attente. Vérifiez votre connexion et réessayez.",
  retry: "Réessayer",

  back: "Tous les postes",
  hours: (hours) => `Horaires\u00a0: ${hours}`,
  allDay: "24 heures sur 24",
  notice: "Avis de la CBP",
  noticeLanguage: "La CBP publie cet avis en anglais seulement.",
  notListed: "La CBP n'affiche pas ce poste en ce moment.",
  noWaits: "La CBP n'a pas de temps d'attente pour ce poste.",

  standard: "Ordinaire",
  standardLanes: "Voies ordinaires",
  chooseLane: "Choisissez votre voie",
  laneFor: {
    standard: "Aucune carte spéciale ni adhésion requise.",
    ready:
      "Toute personne de 16 ans ou plus doit avoir une carte à puce RFID, comme la carte passeport américaine.",
    sentri: "Tout le monde doit être membre de SENTRI.",
    nexus: "Tout le monde doit être membre de NEXUS.",
    fast: "Réservée aux camions et aux chauffeurs approuvés par FAST.",
  },
  laneHint: "Affiche l'attente pour cette voie",
  lanesOpen: (n) => (n <= 1 ? `${n} voie ouverte` : `${n} voies ouvertes`),
  checking: "Recherche de l'attente habituelle…",
  oldWarning:
    "Ce relevé est ancien. L'attente peut être très différente maintenant.",
  noReportNow: "La CBP n'a pas de relevé en ce moment.",
  averages: "Attentes moyennes aujourd'hui",
  graphHint:
    "Choisissez une heure sur le graphique pour voir l'attente moyenne.",
  now: "maintenant",
  averagesFor: (day) =>
    `Moyennes de la CBP pour ${day} à cette période de l'année.`,
  noUsual: "La CBP n'a pas d'attente habituelle pour cette voie aujourd'hui.",
  usualFailed: "Les attentes habituelles ne sont pas disponibles en ce moment.",
  days: [
    "le dimanche",
    "le lundi",
    "le mardi",
    "le mercredi",
    "le jeudi",
    "le vendredi",
    "le samedi",
  ],

  noWait: "Aucune attente",
  closed: "Fermé",
  noData: "Aucune donnée",
  noReport: "Aucun relevé",
  usualTag: "habituel",
  oldTag: "ancien",
  latest: (minutes, age) =>
    `${minutes === 0 ? "" : "d'attente "}en ce moment${age ? `, relevé ${age}` : ""}`,
  usual: (day) => `d'habitude ${day} à cette heure`,
  wasWait: (minutes, age) => `${minutes === 0 ? "" : "d'attente "}${age}`,
  lastReport: (age) =>
    `selon le dernier relevé, ${age ?? "sans heure indiquée"}`,
  closedReported: (age) => (age ? `Relevé ${age}` : "au dernier relevé"),
  notSent: "La CBP n'a pas envoyé de temps d'attente pour cette voie.",

  justNow: "à l'instant",
  ago: (duration) => `il y a ${duration}`,
  marked: (time) => `indiqué ${time}, peut être ancien`,
  // Non-breaking spaces keep each number with its unit.
  duration: (hours, minutes) =>
    [hours && `${hours}\u00a0h`, (minutes || !hours) && `${minutes}\u00a0min`]
      .filter(Boolean)
      .join(" "),
  hoursLong: (n) => (n === 1 ? "1 heure" : `${n} heures`),
  clock: (hour) => {
    if (hour === 0) return "Minuit";
    if (hour === 12) return "Midi";
    return `${hour} h`;
  },
  range: (from, to) => `${from} à ${/^\d/.test(to) ? to : to.toLowerCase()}`,

  traffic: "Voir le trafic en direct",
  trafficNote:
    "Ouvrez la carte et cherchez où commence le rouge. Le rouge indique des voitures lentes ou arrêtées, toutes voies confondues.",
  trafficIn: (app) => `Voir le trafic en direct dans ${app}`,
  appleNote:
    "Apple Maps montre le trafic seulement dans son app pour iPhone et Mac, pas sur son site web.",
};
