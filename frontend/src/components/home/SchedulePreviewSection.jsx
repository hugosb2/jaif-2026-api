export function SchedulePreviewSection() {
  return (
    <section className="relative overflow-hidden bg-mint py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -right-24 top-6 h-64 w-64 rounded-full border-[26px] border-white/25" />
        <span className="absolute -left-20 bottom-0 h-48 w-48 rotate-12 rounded-[28px] bg-white/20" />
      </div>
      <div className="container-if relative grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div>
          <p className="eyebrow">O evento</p>
          <h2 className="section-title mt-2">Sobre o JAIF</h2>
          <span className="mt-4 block h-[3px] w-16 bg-red" />
        </div>
        <div className="prose-if space-y-3 lg:pt-2">
          <p>
            Os Jogos Acadêmicos do IF Baiano reúnem estudantes dos cursos superiores e
            subsequentes dos campi do Instituto em disputas que vão além do placar.
          </p>
          <p>
            O evento nasceu para ampliar os espaços de convivência, fortalecer a integração entre
            os campi e valorizar o protagonismo estudantil por meio do esporte.
          </p>
        </div>
      </div>
    </section>
  );
}