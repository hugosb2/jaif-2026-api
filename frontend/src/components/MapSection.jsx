import { request } from "../lib/api";
import { ScheduleHeading } from "./ScheduleHeading";
import { VenueMap } from "./VenueMap";
import { LoaderCircle, MapPin, TriangleAlert } from "lucide-react";
import React from "react";

export function MapSection() {
  const [matches, setMatches] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    request("/public/schedule")
      .then((payload) => {
        if (alive) setMatches(Array.isArray(payload.matches) ? payload.matches : []);
      })
      .catch(() => {
        if (alive) setFailed(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <React.Fragment>
      <ScheduleHeading
        eyebrow="Locais"
        title="Mapa das partidas"
        description="Veja onde acontece cada jogo em Itapetinga: toque em um local no mapa para conferir as partidas daquele ponto."
      />
      <div className="bg-wash py-10 sm:py-12">
        <div className="container-if">
          {loading ? (
            <div className="flex items-center justify-center rounded-[5px] bg-white py-20 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div>
          ) : (
            <React.Fragment>
              {failed ? (
                <div className="mb-4 flex items-start gap-3 rounded-[5px] border-l-4 border-gold bg-white p-4 shadow-soft">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0 text-gold-ink" />
                  <p className="text-[11.5px] leading-relaxed text-[#40543f]">
                    Não foi possível carregar a lista de partidas agora. O mapa continua
                    disponível com a localização de cada praça esportiva.
                  </p>
                </div>
              ) : null}
              <VenueMap matches={matches} />
              <div className="mt-4 flex items-start gap-3 rounded-[5px] border border-sage bg-white p-4 shadow-soft">
                <MapPin size={16} className="mt-0.5 shrink-0 text-field" />
                <p className="text-[11.5px] leading-relaxed text-[#40543f]">
                  As partidas aparecem no mapa conforme o local informado na programação. Se
                  um jogo estiver em um ponto novo, ele passa a ser exibido ali automaticamente.
                </p>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </React.Fragment>
  );
}
