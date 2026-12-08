import { MAP_CENTER, MAP_ZOOM, TILE_ATTRIBUTION, TILE_URL, VENUE_LOCATIONS } from "../data/venues";
import { normalizedKey } from "../lib/text";
import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";
import React from "react";

const STATUS_LABEL = {
  scheduled: "Agendada",
  live: "Em andamento",
  finished: "Encerrada",
  cancelled: "Cancelada",
};

const CARD_MARKER_WIDTH = 132;
const MARKER_HEIGHT = 46;

// Locais muito próximos (ex.: CSU e Ginásio) empilham o rótulo acima do pino
// para que nenhum esconda o outro.
function anchoredLocations(locations) {
  return locations.map((entry, index) => {
    const stacked = locations.some(
      (other, otherIndex) => otherIndex < index && latitudeDistance(other.location, entry.location) < 80
    );
    return { ...entry, lifted: stacked };
  });
}

function latitudeDistance(a, b) {
  const midLat = (a.lat + b.lat) / 2;
  const dx = (a.lng - b.lng) * 111320 * Math.cos((midLat * Math.PI) / 180);
  const dy = (a.lat - b.lat) * 110540;
  return Math.sqrt(dx * dx + dy * dy);
}

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const hrefFor = (lat, lng) =>
  "https://www.openstreetmap.org/?mlat=" + lat + "&mlon=" + lng + "#map=17/" + lat + "/" + lng;

function markerLabel(location) {
  return (
    '<span class="jaif-map-pin" style="--pin-width:' +
    CARD_MARKER_WIDTH +
    'px">' +
    '<span class="jaif-map-pin__body"><span class="jaif-map-pin__name">' +
    escapeHtml(location.shortName) +
    "</span></span></span>"
  );
}

function popupHtml(location, matches) {
  const rows = matches.length
    ? matches
        .map((match) => {
          const status = STATUS_LABEL[match.status] || "Agendada";
          return (
            '<li class="jaif-popup__match">' +
            '<span class="jaif-popup__time">' +
            escapeHtml(match.time) +
            " · " +
            escapeHtml(match.day) +
            "</span>" +
            '<span class="jaif-popup__teams">' +
            escapeHtml(match.teamA) +
            ' <em>×</em> ' +
            escapeHtml(match.teamB) +
            "</span>" +
            '<span class="jaif-popup__meta">' +
            escapeHtml(match.sport) +
            '<span class="jaif-popup__status" data-status="' +
            escapeHtml(match.status) +
            '">' +
            status +
            "</span></span></li>"
          );
        })
        .join("")
    : '<li class="jaif-popup__empty">Nenhuma partida cadastrada neste local até agora.</li>';

  return (
    '<div class="jaif-popup">' +
    '<p class="jaif-popup__eyebrow">Local ' +
    String(location.order).padStart(2, "0") +
    "</p>" +
    '<p class="jaif-popup__title">' +
    escapeHtml(location.name) +
    "</p>" +
    '<p class="jaif-popup__note">' +
    escapeHtml(location.note) +
    "</p>" +
    '<ul class="jaif-popup__list">' +
    rows +
    "</ul>" +
    '<a class="jaif-popup__link" href="' +
    hrefFor(location.lat, location.lng) +
    '" target="_blank" rel="noreferrer">Abrir no OpenStreetMap</a></div>'
  );
}

function LocationCard({ location, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(location)}
      aria-pressed={active}
      className={
        "flex items-center gap-3 rounded-[5px] border bg-white p-4 text-left shadow-soft transition-colors " +
        (active ? "border-field ring-2 ring-field/20" : "border-transparent hover:border-sage")
      }
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-jungle text-[11px] font-extrabold text-white">
        {String(location.order).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight text-jungle">
        {location.name}
      </span>
    </button>
  );
}

export function VenueMap({ matches }) {
  const [activeId, setActiveId] = React.useState(null);
  const [mapReady, setMapReady] = React.useState(0);
  const [mapError, setMapError] = React.useState(false);
  const mapNode = React.useRef(null);
  const mapRef = React.useRef(null);
  const leafletRef = React.useRef(null);
  const markers = React.useRef(new Map());
  const selectRef = React.useRef(() => {});

  const matchesByVenue = React.useMemo(() => {
    const grouped = new Map();
    for (const match of matches) {
      const key = normalizedKey(match.venue);
      if (!key) continue;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(match);
    }
    for (const list of grouped.values()) {
      list.sort((a, b) =>
        String(a.day + a.time).localeCompare(String(b.day + b.time), "pt-BR")
      );
    }
    return grouped;
  }, [matches]);

  const locations = React.useMemo(
    () =>
      anchoredLocations(
        VENUE_LOCATIONS.map((location) => ({
          location,
          matches: location.keys.flatMap((key) => matchesByVenue.get(key) || []),
        }))
      ),
    [matchesByVenue]
  );

  selectRef.current = (location) => setActiveId(location.id);

  // Cria o mapa uma única vez: o Leaflet é imperativo e não deve ser recriado a cada render.
  React.useEffect(() => {
    let cancelled = false;
    let created = null;

    import("leaflet")
      .then((module) => {
        if (cancelled || !mapNode.current) return;
        const L = module.default;
        const map = L.map(mapNode.current, {
          center: MAP_CENTER,
          zoom: MAP_ZOOM,
          scrollWheelZoom: false,
        });
        L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
        created = map;
        map.invalidateSize();
        // Só publica o mapa depois de pronto; os pinos são desenhados no próximo
        // render (inclusive quando o efeito roda novamente em modo estrito).
        mapRef.current = map;
        leafletRef.current = L;
        setMapReady((ready) => ready + 1);
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
      markers.current.clear();
      if (created) {
        created.remove();
        mapRef.current = null;
        leafletRef.current = null;
      }
    };
  }, []);

  // (Re)desenha os pinos sempre que as partidas chegam da API.
  React.useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map) return;

    for (const marker of markers.current.values()) marker.remove();
    markers.current.clear();

    for (const entry of locations) {
      const { location, matches: list, lifted } = entry;
      const height = lifted ? MARKER_HEIGHT * 1.9 : MARKER_HEIGHT;
      const icon = L.divIcon({
        className: "jaif-map-marker" + (lifted ? " jaif-map-marker--stacked" : ""),
        html: markerLabel(location),
        iconSize: [CARD_MARKER_WIDTH, height],
        iconAnchor: [CARD_MARKER_WIDTH / 2, height],
        popupAnchor: [0, -height + 6],
      });
      const marker = L.marker([location.lat, location.lng], {
        icon,
        title: location.name,
        alt: location.name,
      })
        .bindPopup(popupHtml(location, list), {
          maxWidth: 260,
          minWidth: 220,
          autoPanPadding: [24, 24],
          className: "jaif-map-popup",
          closeButton: false,
        })
        .on("popupopen", () => selectRef.current(location))
        .addTo(map);
      markers.current.set(location.id, marker);
    }
  }, [locations, mapReady]);

  // Foca o local escolhido na lista ao lado do mapa.
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeId) return;
    const marker = markers.current.get(activeId);
    const location = VENUE_LOCATIONS.find((entry) => entry.id === activeId);
    if (!marker || !location) return;
    map.flyTo([location.lat, location.lng], 16, { duration: 0.6 });
    marker.openPopup();
  }, [activeId, mapReady]);

  const locatedVenues = locations.filter((entry) => entry.matches.length > 0).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div className="overflow-hidden rounded-[5px] bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mint px-4 py-3">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
              Itapetinga · Bahia
            </p>
            <h2 className="mt-0.5 text-[14px] font-extrabold text-jungle">Mapa dos locais</h2>
          </div>
          <span className="rounded-[3px] border border-sage px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone">
            {locatedVenues} {locatedVenues === 1 ? "local" : "locais"}
          </span>
        </div>
        <div className="relative">
          <div
            ref={mapNode}
            role="application"
            aria-label="Mapa com a localização dos locais das partidas em Itapetinga"
            className="jaif-leaflet-map h-[min(60vh,520px)] w-full"
          />
          {mapError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-[#fbfff9] px-6 text-center">
              <p className="text-[12px] text-stone">
                Não foi possível carregar o mapa. Use a lista de locais ao lado para abrir a rota.
              </p>
            </div>
          ) : null}
        </div>
        <p className="flex items-center gap-1.5 border-t border-mint bg-[#f7fff6] px-4 py-2.5 text-[10.5px] leading-relaxed text-stone">
          <Navigation size={12} className="shrink-0 text-field" />
          Toque em um pino para ver as partidas de cada local. Use os botões do mapa para
          aproximar.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {locations.map((entry) => (
          <LocationCard
            key={entry.location.id}
            location={entry.location}
            active={activeId === entry.location.id}
            onSelect={(location) => setActiveId(location.id)}
          />
        ))}
      </div>
    </div>
  );
}
