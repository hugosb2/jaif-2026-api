import { MODALITIES } from "../../data/constants";
import { MapPin } from "lucide-react";
import React, { Fragment } from "react";
import { Reveal } from "../Reveal";
import { ScheduleHeading } from "../ScheduleHeading";
export function ModalidadesPage() {
const [d, v] = React.useState(MODALITIES[0].name);
const f = MODALITIES.find((R) => R.name === d) || MODALITIES[0];
return (
<Fragment>
<ScheduleHeading
eyebrow="Modalidades"
title="Entenda cada modalidade"
description="Oito modalidades e dez provas previstas, entre esportes coletivos e individuais, no Campus Itapetinga e em arenas da cidade."
/>
<section className="relative overflow-hidden bg-ink py-12 sm:py-14">
<img
key={f.name}
src={f.image}
alt=""
aria-hidden="true"
className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
/>
<div
aria-hidden="true"
className="pointer-events-none absolute inset-0"
style={{ background: "linear-gradient(100deg, rgba(34,16,11,0.97) 0%, rgba(56,27,17,0.93) 42%, rgba(82,42,25,0.8) 72%, rgba(82,42,25,0.72) 100%)" }}
/>
<div
aria-hidden="true"
className="pointer-events-none absolute inset-0"
style={{ background: "linear-gradient(180deg, rgba(34,16,11,0.35) 0%, transparent 35%, rgba(34,16,11,0.45) 100%)" }}
/>
<div className="container-if relative grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
<div>
<h2 className="text-[24px] font-extrabold leading-tight text-gold sm:text-[28px]">
Selecione uma modalidade
</h2>
<p className="mt-2 text-[13px] leading-relaxed text-[#ffdfcc]">
Escolha abaixo para conhecer o formato, as equipes e onde a prova acontece.
</p>
<div className="mt-5 grid grid-cols-2 gap-2">
{MODALITIES.map((R) => (
<button
type="button"
key={R.name}
onClick={() => v(R.name)}
aria-pressed={d === R.name}
className={"rounded-[5px] border px-3 py-2.5 text-center text-[11.5px] font-bold leading-tight transition-colors " + (d === R.name ? "border-gold-bright bg-gold-bright text-gold-ink" : "border-[#7c3e29] bg-brick-dark text-[#e3c0b3] hover:border-gold hover:text-gold")}
>
{R.name}
</button>
))}
</div>
</div>
<div className="border-l-4 border-gold pl-5 sm:pl-6">
<p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">
Modalidade em destaque
</p>
<h3 className="mt-2 text-[26px] font-extrabold text-[#fff5ed]">{f.name}</h3>
<div className="mt-3 flex flex-wrap gap-2">
<span className="rounded-[4px] border border-[#7c3e29] bg-brick-deeper px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#ffdfcc]">
{f.type}
</span>
<span className="rounded-[4px] border border-[#7c3e29] bg-brick-deeper px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#ffdfcc]">
{f.gender}
</span>
<span className="rounded-[4px] border border-[#7c3e29] bg-brick-deeper px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#ffdfcc]">
Campus Itapetinga
</span>
</div>
<p className="mt-4 text-[13.5px] leading-relaxed text-[#fff5ed]">{f.description}</p>
<p className="mt-4 flex items-start gap-2 text-[12px] text-[#ffdfcc]">
<MapPin size={14} className="mt-0.5 shrink-0 text-gold" />
{f.venue} — Campus Itapetinga
</p>
</div>
</div>
</section>
<section className="bg-wash py-12 sm:py-14">
<div className="container-if">
<div className="flex flex-wrap items-end justify-between gap-3">
<div>
<p className="eyebrow">Programação esportiva</p>
<h2 className="section-title mt-2">Todas as modalidades</h2>
</div>
<span className="rounded-[4px] border border-sage bg-white px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-jungle">
8 modalidades · 10 provas
</span>
</div>
<div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
{MODALITIES.map((R, C) => (
<Reveal key={R.name} delay={C * 55} className="h-full">
<article className="group flex h-full flex-col overflow-hidden rounded-[5px] bg-white shadow-card transition-transform duration-300 hover:-translate-y-1">
<div className="relative aspect-[16/10] overflow-hidden bg-sage">
<img
src={R.image}
alt={"Modalidade " + R.name}
loading="lazy"
className="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-105"
/>
<span className="absolute left-3 top-3 rounded-[4px] bg-white/95 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-jungle">
{R.type}
</span>
</div>
<div className="flex flex-1 flex-col p-4">
<h3 className="text-[14.5px] font-extrabold text-jungle">{R.name}</h3>
<p className="mt-0.5 text-[11px] text-stone">{R.gender}</p>
<p className="mt-auto flex items-center gap-1.5 pt-3 text-[10.5px] font-semibold text-field">
<MapPin size={12} />
{R.venue}
</p>
</div>
</article>
</Reveal>
))}
</div>
<p className="mt-4 text-[9.5px] uppercase tracking-[0.08em] text-stone">
Imagens ilustrativas das modalidades.
</p>
</div>
</section>
</Fragment>
);
}