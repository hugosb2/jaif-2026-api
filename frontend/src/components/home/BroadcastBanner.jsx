import { BROADCAST } from "../../data/constants";
import { ExternalLink } from "lucide-react";

// Faixa de transmissão: destaque da home para o placar ao vivo dos jogos.
export function BroadcastBanner() {
  return (
    <section className="bg-wash pt-8 sm:pt-10">
      <div className="container-if">
        <a
          href={BROADCAST.url}
          target="_blank"
          rel="noreferrer"
          className="broadcast-highlight"
        >
          <div className="broadcast-highlight__main">
            <span className="broadcast-highlight__badge">
              <span className="broadcast-highlight__dot" />
              Ao vivo
            </span>
            <div>
              <p className="broadcast-highlight__eyebrow">Transmissão dos jogos</p>
              <p className="broadcast-highlight__title">
                Acompanhe o placar em tempo real em{" "}
                <span className="broadcast-highlight__url">{BROADCAST.label}</span>
              </p>
            </div>
          </div>
          <span className="broadcast-highlight__cta">
            Assistir agora
            <ExternalLink size={14} />
          </span>
        </a>
      </div>
    </section>
  );
}