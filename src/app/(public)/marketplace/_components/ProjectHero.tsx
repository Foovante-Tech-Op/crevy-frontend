"use client";

import { Clock, MapPin } from "lucide-react";
import Image from "next/image";
import type { MarketplaceProject } from "@/lib/services/project-service";
import RequestProjectInfoButton from "./RequestProjectInfoButton";

interface ProjectDetailProps {
  project: MarketplaceProject;
  visual: { heroImage: string };
}

const formatNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : null;
};

export default function ProjectHero({ project, visual }: ProjectDetailProps) {
  const price = formatNumber(project.pricePerCredit);
  const availableCredits = formatNumber(project.availableCredits);
  const vintages: string[] = Array.isArray(project.vintages)
    ? project.vintages.map(String)
    : project.vintage
      ? [String(project.vintage)]
      : [];
  const registries: string[] = Array.isArray(project.registries)
    ? project.registries.map(String)
    : project.registry
      ? [String(project.registry)]
      : [];
  const location = [project.region, project.country].filter(Boolean).join(", ");

  return (
    <section className="relative flex min-h-[80vh] flex-col justify-end overflow-hidden border-b border-slate-900 bg-slate-950 text-white">
      <div className="absolute inset-0">
        <Image
          src={visual.heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-page gap-12 px-6 pt-6 pb-16 lg:px-10 lg:grid-cols-[1fr_24rem] lg:items-end">
        <div className="space-y-7">
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em]">
            {project.projectType ? (
              <span className="border border-slate-700 bg-slate-900/80 px-3 py-2 text-brand">
                {String(project.projectType).replace(/_/g, " ")}
              </span>
            ) : null}
            {registries.length ? (
              <span className="border border-slate-700 bg-slate-950/80 px-3 py-2 text-slate-300">
                {registries.length > 1 ? "Registries: " : "Registry: "}
                {registries.join(", ")}
              </span>
            ) : null}
            <span className="border border-slate-700 bg-slate-950/80 px-3 py-2 text-slate-300">
              Marketplace listing
            </span>
          </div>

          <h1 className="max-w-4xl text-4xl font-extrabold uppercase leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {project.name}
          </h1>

          <div className="flex flex-wrap gap-x-8 gap-y-4 border-l-2 border-brand pl-5 text-sm">
            {location ? (
              <p className="flex items-center gap-2 text-slate-200">
                <MapPin size={14} className="text-brand" /> {location}
              </p>
            ) : null}
            {vintages.length ? (
              <p className="flex items-center gap-2 text-slate-200">
                <Clock size={14} className="text-brand" />
                {vintages.length > 1 ? "Vintages" : "Vintage"}{" "}
                {vintages.join(", ")}
              </p>
            ) : null}
          </div>

          {project.description ? (
            <p className="max-w-3xl text-base leading-relaxed text-slate-300">
              {project.description}
            </p>
          ) : null}
        </div>

        <aside className="space-y-6 border border-slate-700 bg-slate-950/90 p-6 shadow-xl backdrop-blur">
          <div className="space-y-4">
            {availableCredits ? (
              <div className="flex items-end justify-between gap-4">
                <span className="text-xs uppercase tracking-widest text-slate-400">
                  Available credits
                </span>
                <span className="font-mono text-xl font-bold tabular-nums">
                  {availableCredits}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    tCO₂e
                  </span>
                </span>
              </div>
            ) : null}
            {price ? (
              <div className="flex items-end justify-between gap-4 border-t border-slate-800 pt-4">
                <span className="text-xs uppercase tracking-widest text-slate-400">
                  Recorded price
                </span>
                <span className="font-mono text-xl font-bold tabular-nums">
                  {project.currencyCode ? `${project.currencyCode} ` : ""}
                  {price}
                  <span className="ml-1 text-xs font-normal text-slate-400">
                    per credit
                  </span>
                </span>
              </div>
            ) : null}
            {!availableCredits && !price ? (
              <p className="text-sm leading-relaxed text-slate-300">
                Credit availability and pricing have not been published for this
                project.
              </p>
            ) : null}
          </div>

          <RequestProjectInfoButton project={project} />
          <p className="text-center text-xs leading-relaxed text-slate-400">
            This listing is for review and inquiries. It does not offer online
            purchase or contracting.
          </p>
        </aside>
      </div>
    </section>
  );
}
