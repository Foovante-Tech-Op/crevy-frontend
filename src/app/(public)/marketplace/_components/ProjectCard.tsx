"use client";

import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useMemo } from "react";

const DEFAULT_IMAGES: Record<string, string> = {
  regenerative_agriculture:
    "https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg?auto=compress&cs=tinysrgb&w=800",
  reforestation:
    "https://images.pexels.com/photos/440731/pexels-photo-440731.jpeg?auto=compress&cs=tinysrgb&w=800",
  renewable_energy:
    "https://images.pexels.com/photos/414837/pexels-photo-414837.jpeg?auto=compress&cs=tinysrgb&w=800",
  biochar:
    "https://images.pexels.com/photos/259280/pexels-photo-259280.jpeg?auto=compress&cs=tinysrgb&w=800",
  blue_carbon:
    "https://images.pexels.com/photos/1680140/pexels-photo-1680140.jpeg?auto=compress&cs=tinysrgb&w=800",
  waste_management:
    "https://images.pexels.com/photos/802221/pexels-photo-802221.jpeg?auto=compress&cs=tinysrgb&w=800",
  default:
    "https://images.pexels.com/photos/1072824/pexels-photo-1072824.jpeg?auto=compress&cs=tinysrgb&w=800",
};

const formatNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : null;
};

export const ProjectCard = memo(function ProjectCard({
  project,
}: {
  project: Record<string, any>;
}) {
  const projectType = String(project.projectType || "");
  const imageUrl = useMemo(
    () =>
      project.imageUrl || DEFAULT_IMAGES[projectType] || DEFAULT_IMAGES.default,
    [project.imageUrl, projectType],
  );
  const location = [project.region, project.country].filter(Boolean).join(", ");
  const volume = formatNumber(project.availableCredits);
  const price = formatNumber(project.pricePerCredit || project.pricePerTonne);

  return (
    <Link
      href={`/marketplace/detail?id=${encodeURIComponent(project.id)}`}
      className="group block h-full outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
    >
      <article className="relative flex h-full flex-col border border-slate-200 bg-white shadow-sm transition-colors hover:border-slate-900 hover:shadow-md">
        <div className="relative h-64 overflow-hidden bg-slate-950">
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
          />
          <div className="absolute left-4 right-4 top-4 flex justify-between gap-2">
            {projectType ? (
              <span className="border border-slate-800 bg-slate-950/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white">
                {projectType.replace(/_/g, " ")}
              </span>
            ) : (
              <span />
            )}
            <span className="border border-slate-700 bg-slate-950/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-200">
              Marketplace listing
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          {location ? (
            <p className="mb-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-brand" /> {location}
            </p>
          ) : null}
          <h2 className="mb-3 line-clamp-2 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 transition-colors group-hover:text-brand">
            {project.name}
          </h2>
          {project.description ? (
            <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-slate-600">
              {project.description}
            </p>
          ) : null}

          <div className="mt-auto grid grid-cols-2 gap-3 border-y border-slate-200 py-4">
            <div>
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Available credits
              </p>
              <p className="font-mono font-bold tabular-nums text-slate-900">
                {volume ? `${volume} tCO₂e` : "Not published"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Recorded price
              </p>
              <p className="font-mono font-bold tabular-nums text-slate-900">
                {price
                  ? `${project.currencyCode ? `${project.currencyCode} ` : ""}${price}`
                  : "Not published"}
              </p>
            </div>
          </div>
          <span className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-700 group-hover:text-slate-950">
            View project details →
          </span>
        </div>
      </article>
    </Link>
  );
});
