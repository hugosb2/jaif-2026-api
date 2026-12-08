import { DelegationsSection } from "../components/DelegationsSection";
import { ResultsSection } from "../components/ResultsSection";
import { MapSection } from "../components/MapSection";
import { ScheduleSection } from "../components/ScheduleSection";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import React, { Fragment } from "react";
import { HeroSection } from "../components/home/HeroSection";
import { BroadcastBanner } from "../components/home/BroadcastBanner";
import { HighlightsSection } from "../components/home/HighlightsSection";
import { ModalitiesSection } from "../components/home/ModalitiesSection";
import { ModalidadesPage } from "../components/home/ModalidadesPage";
import { SchedulePreviewSection } from "../components/home/SchedulePreviewSection";
import { DelegationsPreviewSection } from "../components/home/DelegationsPreviewSection";
import { ContactSection } from "../components/home/ContactSection";
export function SiteApp() {
  const [d, v] = React.useState("visao");
  React.useEffect(() => {
    const f = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: f ? "auto" : "smooth",
    });
  }, [d]);
  return (
    <div className="min-h-screen bg-wash">
      <SiteHeader active={d} onChange={v} />
      <main className="animate-page">
        {d === "visao" ? <OverviewPage onChange={v} /> : null}
        {d === "programacao" ? <ScheduleSection /> : null}
        {d === "mapa" ? <MapSection /> : null}
        {d === "resultados" ? <ResultsSection onChange={v} /> : null}
        {d === "modalidades" ? <ModalidadesPage onChange={v} /> : null}
        {d === "delegacoes" ? <DelegationsSection onChange={v} /> : null}
      </main>
      <SiteFooter onChange={v} />
    </div>
  );
}

export function OverviewPage({ onChange: d }) {
  return (
    <Fragment>
      <HeroSection onChange={d} />
      <HighlightsSection />
      <BroadcastBanner />
      <ModalitiesSection onChange={d} />
      <SchedulePreviewSection />
      <DelegationsPreviewSection />
      <ContactSection onChange={d} />
    </Fragment>
  );
}
