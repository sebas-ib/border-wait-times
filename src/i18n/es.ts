import type { Words } from "./words";

export const es: Words = {
  language: "Idioma",
  appTitle: "Tiempos de espera en la frontera",
  crossingTitle: "Cruce",

  title: "Tiempos de espera en la frontera",
  border: "Frontera",
  from: { mexico: "Desde México", canada: "Desde Canadá" },
  intoUsa: {
    mexico: "De México a Estados Unidos",
    canada: "De Canadá a Estados Unidos",
  },
  howCrossing: "Cómo vas a cruzar",
  modes: { car: "Auto", walk: "A pie", truck: "Carga" },
  search: "Busca un cruce o estado",
  checked: (age) => `De oeste a este. Consultado ${age}.`,
  notRefreshed: (age) => `No se pudo actualizar. Última consulta: ${age}.`,
  noMatch: "Ningún cruce coincide.",
  silent: "Sin reporte en este momento",
  otherCrossings: "Otros cruces",
  regions: {
    "New Mexico": "Nuevo México",
    "New York": "Nueva York",
    "North Dakota": "Dakota del Norte",
  },
  stopHint: "Muestra todos los carriles y las esperas promedio",
  longest: "La fila más larga",
  only: (lane) => `Solo ${lane}`,
  oldReport: "Reporte antiguo",
  old: (age) => `Antiguo: ${age}`,

  loading: "Cargando los tiempos de espera",
  loadFailed:
    "No se pudieron cargar los tiempos de espera. Revisa tu conexión e inténtalo de nuevo.",
  retry: "Intentar de nuevo",

  back: "Todos los cruces",
  hours: (hours) => `Horario: ${hours}`,
  allDay: "las 24 horas",
  notice: "Aviso de CBP",
  noticeLanguage: "CBP publica este aviso solo en inglés.",
  notListed: "CBP no muestra este cruce en este momento.",
  noWaits: "CBP no tiene tiempos de espera para este cruce.",

  standard: "Normal",
  standardLanes: "Carriles normales",
  chooseLane: "Elige tu carril",
  laneFor: {
    standard: "No se necesita tarjeta especial ni membresía.",
    ready:
      "A partir de los 16 años, todos necesitan una tarjeta con chip RFID, como la tarjeta de pasaporte o la de cruce fronterizo.",
    sentri: "Todos deben ser miembros de SENTRI.",
    nexus: "Todos deben ser miembros de NEXUS.",
    fast: "Solo para camiones y conductores aprobados en FAST.",
  },
  laneHint: "Muestra la espera de este carril",
  lanesOpen: (n) => (n === 1 ? "1 carril abierto" : `${n} carriles abiertos`),
  checking: "Consultando la espera habitual…",
  oldWarning:
    "Este reporte es antiguo. La espera puede ser muy distinta ahora.",
  noReportNow: "CBP no tiene un reporte en este momento.",
  averages: "Esperas promedio de hoy",
  graphHint: "Elige cualquier hora en la gráfica para ver su espera promedio.",
  now: "ahora",
  averagesFor: (day) => `Promedios de CBP para ${day} en esta época del año.`,
  noUsual: "CBP no tiene esperas habituales para este carril hoy.",
  usualFailed: "Las esperas habituales no están disponibles en este momento.",
  days: [
    "los domingos",
    "los lunes",
    "los martes",
    "los miércoles",
    "los jueves",
    "los viernes",
    "los sábados",
  ],

  noWait: "Sin espera",
  closed: "Cerrado",
  noData: "Sin datos",
  noReport: "Sin reporte",
  usualTag: "habitual",
  oldTag: "antiguo",
  latest: (minutes, age) =>
    `${minutes === 0 ? "" : "de espera "}en este momento${age ? `, según el reporte de ${age}` : ""}`,
  usual: (day) => `es lo habitual ${day} a esta hora`,
  wasWait: (minutes, age) => `${minutes === 0 ? "" : "de espera "}${age}`,
  lastReport: (age) => `según el último reporte, ${age ?? "sin hora indicada"}`,
  closedReported: (age) => (age ? `Reportado ${age}` : "en el último reporte"),
  notSent: "CBP no ha enviado un tiempo de espera para este carril.",

  justNow: "ahora mismo",
  ago: (duration) => `hace ${duration}`,
  marked: (time) => `con hora ${time}, puede ser antiguo`,
  // Non-breaking spaces keep each number with its unit.
  duration: (hours, minutes) =>
    [hours && `${hours}\u00a0h`, (minutes || !hours) && `${minutes}\u00a0min`]
      .filter(Boolean)
      .join(" "),
  hoursLong: (n) => (n === 1 ? "1 hora" : `${n} horas`),
  clock: (hour) => {
    if (hour === 0) return "Medianoche";
    if (hour === 12) return "Mediodía";
    return `${hour % 12} ${hour < 12 ? "a.m." : "p.m."}`;
  },
  range: (from, to) => `${from} a ${/^\d/.test(to) ? to : to.toLowerCase()}`,

  traffic: "Ver el tráfico en vivo",
  trafficNote:
    "Abre el mapa y busca dónde empieza el rojo. El rojo indica autos lentos o detenidos, en cualquier carril.",
  trafficIn: (app) => `Ver el tráfico en vivo en ${app}`,
  appleNote:
    "Apple Maps muestra el tráfico solo en su app para iPhone y Mac, no en su sitio web.",
};
