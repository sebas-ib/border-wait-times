export type Place = { latitude: number; longitude: number };

/**
 * Where each crossing's checkpoint is, by port number, because the feed doesn't say. Checked
 * against OpenStreetMap and the US Bureau of Transportation Statistics. Crossings that are only
 * for people on foot are left out, as are entries that don't say which crossing they mean.
 */
const POSITIONS: Record<string, [latitude: number, longitude: number]> = {
  // California
  "250401": [32.5428, -117.0309], // San Ysidro
  "250601": [32.5503, -116.9385], // Otay Mesa Passenger
  "250602": [32.5503, -116.9351], // Otay Mesa Commercial
  "250501": [32.5759, -116.6276], // Tecate
  "250302": [32.6644, -115.497], // Calexico West
  "250301": [32.6764, -115.3905], // Calexico East
  "250201": [32.7181, -114.7286], // Andrade
  // Arizona
  "260801": [32.4863, -114.7837], // San Luis I
  "260802": [32.4613, -114.6988], // San Luis II
  "260201": [31.8797, -112.8179], // Lukeville
  "260402": [31.3363, -110.968], // Nogales Mariposa
  "260401": [31.3322, -110.9433], // Nogales Deconcini
  "260301": [31.3339, -109.9484], // Naco
  "260305": [31.3339, -109.9484],
  "260101": [31.3334, -109.5608], // Douglas
  // New Mexico
  "240601": [31.7837, -107.6279], // Columbus
  "240801": [31.7839, -106.6794], // Santa Teresa
  // Texas
  "240202": [31.75, -106.4871], // El Paso, Paso Del Norte
  "202401": [31.75, -106.4871],
  "240204": [31.7467, -106.483], // El Paso, Stanton
  "240201": [31.7669, -106.4516], // El Paso, Bridge of the Americas
  "240207": [31.7669, -106.4516],
  "240215": [31.7669, -106.4516],
  "240203": [31.6726, -106.3366], // El Paso, Ysleta
  "240104": [31.6726, -106.3366],
  "240401": [31.4351, -106.1427], // Tornillo
  l24501: [31.2718, -105.8557], // Fort Hancock
  "240301": [29.5621, -104.3916], // Presidio
  "230201": [29.3268, -100.9276], // Del Rio
  "230301": [28.7058, -100.5066], // Eagle Pass I
  "230302": [28.6988, -100.5068], // Eagle Pass II
  "230403": [27.7023, -99.7438], // Laredo, Colombia Solidarity
  "230404": [27.5988, -99.5343], // Laredo, World Trade
  "230401": [27.5014, -99.508], // Laredo I
  "230402": [27.5025, -99.503], // Laredo II
  "231001": [26.4041, -99.017], // Roma
  "231002": [26.4041, -99.017],
  "230701": [26.367, -98.8013], // Rio Grande City
  "230503": [26.1452, -98.3121], // Anzalduas
  "230501": [26.095, -98.2711], // Hidalgo
  "230502": [26.0884, -98.2009], // Pharr
  "230902": [26.0695, -98.0723], // Donna
  "230901": [26.0633, -97.95], // Progreso
  "535503": [26.0383, -97.7385], // Los Indios
  "535501": [25.8939, -97.5058], // Brownsville B&M
  "230106": [25.8939, -97.5058],
  "535504": [25.8968, -97.4981], // Brownsville Gateway
  "230103": [25.8968, -97.4981],
  "535502": [25.8903, -97.4776], // Brownsville Veterans
  // Washington
  "300403": [49.0013, -123.0686], // Point Roberts
  "300402": [49.0002, -122.7555], // Peace Arch
  "300401": [49.0019, -122.7382], // Pacific Highway
  "302301": [49.0017, -122.4864], // Lynden
  "300901": [49.0019, -122.2664], // Sumas
  // Montana, North Dakota and Minnesota
  "331001": [48.9984, -111.9612], // Sweetgrass
  "340101": [48.9992, -97.2402], // Pembina
  "360401": [48.6058, -93.403], // International Falls
  // Michigan
  "380301": [46.4948, -84.3678], // Sault Ste. Marie
  "380102": [42.3003, -83.1041], // Gordie Howe
  "380001": [42.3209, -83.0809], // Ambassador Bridge
  "380002": [42.3285, -83.042], // Windsor Tunnel
  "380201": [42.9987, -82.4363], // Port Huron
  // New York
  "090102": [43.0884, -79.0663], // Rainbow Bridge
  "090103": [43.1093, -79.0563], // Whirlpool Bridge
  "090104": [43.1526, -79.036], // Lewiston Bridge
  "090101": [42.904, -78.9001], // Peace Bridge
  "070801": [44.3485, -75.9845], // Alexandria Bay
  "070101": [44.7217, -75.455], // Ogdensburg
  "070401": [44.9812, -74.7402], // Massena
  "071201": [45.0077, -73.4554], // Champlain
  // Vermont
  "021201": [45.013, -73.0864], // Highgate Springs
  "020901": [45.0041, -72.0896], // Derby Line
  "021101": [45.0103, -71.7941], // Norton
  // Maine
  "010401": [45.8063, -70.3974], // Jackman
  L01901: [47.3574, -68.3351], // Madawaska
  "010601": [46.1346, -67.7825], // Houlton
  "011503": [45.1613, -67.3076], // Calais, International Avenue
  "011502": [45.1706, -67.297], // Calais, Milltown
  "011501": [45.1909, -67.2836], // Calais, Ferry Point
};

export function placeOf(id: string): Place | null {
  const position = POSITIONS[id];
  return position ? { latitude: position[0], longitude: position[1] } : null;
}

/** Google Maps at a place, with its traffic turned on. */
export function googleTrafficUrl({ latitude, longitude }: Place): string {
  return `https://www.google.com/maps/@?api=1&map_action=map&center=${latitude}%2C${longitude}&zoom=15&layer=traffic`;
}

/** Apple Maps at a place, as its driving map, which is the one with traffic. */
export function appleTrafficUrl({ latitude, longitude }: Place): string {
  return `https://maps.apple.com/frame?center=${latitude}%2C${longitude}&span=0.02%2C0.02&map=driving`;
}
