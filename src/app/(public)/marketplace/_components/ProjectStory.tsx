"use client";

interface ProjectStoryProps {
  project: Record<string, any>;
}

const displayValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  return String(value);
};

const displayList = (value: unknown) => {
  if (Array.isArray(value))
    return value.length ? value.map(String).join(", ") : null;
  return displayValue(value);
};

export default function ProjectStory({ project }: ProjectStoryProps) {
  const facts: Array<[string, string | null]> = [
    ["Project type", displayValue(project.projectType)?.replace(/_/g, " ")],
    ["Country", displayValue(project.country)],
    ["Region", displayValue(project.region)],
    ["Registry", displayList(project.registries ?? project.registry)],
    ["Credit vintage", displayList(project.vintages ?? project.vintage)],
    ["Start date", displayValue(project.startDate)],
    ["End date", displayValue(project.endDate)],
    ["Project code", displayValue(project.code)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <main className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:px-16">
      <section>
        <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          Project description
        </h2>
        {project.description ? (
          <p className="whitespace-pre-line border-l-2 border-brand pl-6 text-lg leading-relaxed text-slate-800">
            {project.description}
          </p>
        ) : (
          <p className="border-l-2 border-slate-200 pl-6 text-base leading-relaxed text-slate-500">
            No public description has been provided for this project.
          </p>
        )}
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-slate-500">
          Information on this page is limited to project and credit records
          currently available in Crevy. Request further details from the team if
          you need supporting documentation.
        </p>
      </section>

      <aside className="h-fit border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          Published project information
        </h2>
        {facts.length ? (
          <dl className="space-y-4">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-slate-100 pb-3 last:border-0"
              >
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="text-right text-xs font-semibold capitalize text-slate-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-slate-500">
            No additional project details have been published.
          </p>
        )}
      </aside>
    </main>
  );
}
