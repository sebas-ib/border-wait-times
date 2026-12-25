import type { Border } from "./types";

type Region = { name: string; border: Border; ids: string[] };

/**
 * The feed has no locations, so this lists each state's crossings from west to east, by port
 * number. Crossings that aren't listed here still appear, under "Other crossings".
 */
export const REGIONS: Region[] = [
  {
    name: "California",
    border: "mexico",
    ids: [
      "250401", // San Ysidro
      "250407", // San Ysidro PedWest
      "250409", // Cross Border Express
      "250601", // Otay Mesa Passenger
      "250602", // Otay Mesa Commercial
      "250608",
      "250609",
      "250501", // Tecate
      "250302", // Calexico West
      "250301", // Calexico East
      "250201", // Andrade
    ],
  },
  {
    name: "Arizona",
    border: "mexico",
    ids: [
      "260801", // San Luis I
      "260802", // San Luis II
      "260201", // Lukeville
      "260402", // Nogales Mariposa
      "260401", // Nogales Deconcini
      "260403", // Nogales Morley Gate
      "260301", // Naco
      "260305",
      "260101", // Douglas
    ],
  },
  {
    name: "New Mexico",
    border: "mexico",
    ids: [
      "240601", // Columbus
      "240801", // Santa Teresa
    ],
  },
  {
    name: "Texas",
    border: "mexico",
    ids: [
      "240202", // El Paso, Paso Del Norte
      "202401",
      "240204", // El Paso, Stanton
      "240201", // El Paso, Bridge of the Americas
      "240207",
      "240215",
      "240221",
      "240203", // El Paso, Ysleta
      "240104",
      "240401", // Tornillo
      "l24501", // Fort Hancock
      "240301", // Presidio
      "230201", // Del Rio
      "230301", // Eagle Pass I
      "230302", // Eagle Pass II
      "230403", // Laredo, Colombia Solidarity
      "230404", // Laredo, World Trade
      "230401", // Laredo I
      "230402", // Laredo II
      "231001", // Roma
      "231002",
      "230701", // Rio Grande City
      "230503", // Anzalduas
      "230501", // Hidalgo
      "230502", // Pharr
      "230902", // Donna
      "230901", // Progreso
      "535503", // Los Indios
      "535501", // Brownsville B&M
      "230106",
      "535504", // Brownsville Gateway
      "230103",
      "535502", // Brownsville Veterans
    ],
  },
  {
    name: "Washington",
    border: "canada",
    ids: [
      "300403", // Point Roberts
      "300402", // Peace Arch
      "300401", // Pacific Highway
      "302301", // Lynden
      "300901", // Sumas
    ],
  },
  { name: "Montana", border: "canada", ids: ["331001"] },
  { name: "North Dakota", border: "canada", ids: ["340101"] },
  { name: "Minnesota", border: "canada", ids: ["360401"] },
  {
    name: "Michigan",
    border: "canada",
    ids: [
      "380301", // Sault Ste. Marie
      "380102", // Gordie Howe
      "380001", // Ambassador Bridge
      "380002", // Windsor Tunnel
      "380201", // Port Huron
    ],
  },
  {
    name: "New York",
    border: "canada",
    ids: [
      "090102", // Rainbow Bridge
      "090103", // Whirlpool Bridge
      "090104", // Lewiston Bridge
      "090101", // Peace Bridge
      "070801", // Alexandria Bay
      "070101", // Ogdensburg
      "070401", // Massena
      "071201", // Champlain
    ],
  },
  {
    name: "Vermont",
    border: "canada",
    ids: [
      "021201", // Highgate Springs
      "020901", // Derby Line
      "021101", // Norton
    ],
  },
  {
    name: "Maine",
    border: "canada",
    ids: [
      "010401", // Jackman
      "L01901", // Madawaska
      "010601", // Houlton
      "011503", // Calais, International Avenue
      "011502", // Calais, Milltown
      "011501", // Calais, Ferry Point
    ],
  },
];
