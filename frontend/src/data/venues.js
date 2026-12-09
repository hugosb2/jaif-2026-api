// Locais das partidas do JAIF 2026 em Itapetinga — Bahia.
// Coordenadas e nomes seguem o mapa oficial da edição (jaif-2026.vercel.app).
import { normalizedKey } from "../lib/text";

export const MAP_CENTER = [-15.2506, -40.2445];
export const MAP_ZOOM = 14;
export const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const VENUE_SEED = [
  {
    id: "campus",
    name: "IF Baiano - Campus Itapetinga",
    shortName: "Campus IF",
    note: "Sede da edição — competições no campus",
    lat: -15.2454222,
    lng: -40.2282971,
    aliases: [
      "Campus Itapetinga",
      "IF Baiano Campus Itapetinga",
      "Campus",
      "IF Baiano",
      "Campus IF Baiano",
    ],
  },
  {
    id: "ginasio",
    name: "Ginásio Poliesportivo de Itapetinga",
    shortName: "Ginásio",
    note: "Futsal, basquete 3x3 e vôlei de quadra",
    lat: -15.2568125,
    lng: -40.2431875,
    aliases: ["Ginásio de Esportes", "Ginásio"],
  },
  {
    id: "csu",
    name: "Centro Social Urbano (CSU)",
    shortName: "CSU",
    note: "Semifinais e disputas de quadra",
    lat: -15.2556555,
    lng: -40.242718,
    aliases: ["Quadra Esportiva do CSU", "Quadra do CSU", "Centro Social Urbano"],
  },
  {
    id: "lago",
    name: "Praça da Lagoa",
    shortName: "Lagoa",
    note: "Jogos de areia",
    lat: -15.2565,
    lng: -40.2576,
    aliases: ["Praça da Lagoa", "Lagoa de Itapetinga", "Lagoa", "Parque da Lagoa", "Parque Poliesportivo da Lagoa"],
  },
  {
    id: "dutra",
    name: "Colégio Estadual Alfredo Dutra",
    shortName: "Alfredo Dutra",
    note: "Futevôlei e jogos externos",
    lat: -15.242407,
    lng: -40.240448,
    aliases: ["Dutra", "Colégio Alfredo Dutra"],
  },
];

export const VENUE_LOCATIONS = VENUE_SEED.map((venue, index) => ({
  ...venue,
  order: index + 1,
  keys: [venue.name, venue.shortName, ...venue.aliases].map((value) => normalizedKey(value)),
}));

export function locationOfVenue(venue) {
  const key = normalizedKey(venue);
  if (!key) return null;
  return VENUE_LOCATIONS.find((location) => location.keys.includes(key)) || null;
}
