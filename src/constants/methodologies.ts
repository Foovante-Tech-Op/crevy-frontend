export type Registry = "Verra VCS" | "UNFCCC CDM";
export type Sector = "Waste";

export interface FoundationalStandard {
  id: string;
  title: string;
  scope: string[];
  purpose: string;
  sourceUrl: string;
}

export interface Methodology {
  id: string;
  code: string;
  registry: Registry;
  title: string;
  version: string;
  sector: Sector;
  officialStatus: string;
  reviewedOn: string;
  officialScope: string;
  crevyStatus: string;
  sourceUrl: string;
}

export const FOUNDATIONAL_STANDARDS: FoundationalStandard[] = [
  {
    id: "iso-14064-2-2019",
    title: "ISO 14064-2:2019",
    scope: ["Project-level GHG quantification", "Monitoring", "Reporting"],
    purpose:
      "Sets requirements and guidance for quantifying, monitoring, and reporting project-level greenhouse-gas emission reductions and removal enhancements. It is not a crediting methodology or registry approval.",
    sourceUrl: "https://www.iso.org/standard/66454.html",
  },
];

// Officially listed methods are references only. Neither method is an approved
// fit for Crevy's pilot until the project activity and eligibility are reviewed.
export const METHODOLOGY_CATALOG: Methodology[] = [
  {
    id: "verra-vm0046-v1",
    code: "VM0046",
    registry: "Verra VCS",
    title: "Methodology for Reducing Food Loss and Waste",
    version: "1.0",
    sector: "Waste",
    officialStatus: "Active",
    reviewedOn: "21 Nov 2026",
    officialScope:
      "Avoids food loss and waste by keeping food in the human food supply chain.",
    crevyStatus: "Project fit not assessed",
    sourceUrl:
      "https://verra.org/methodologies/vm0046-methodology-for-reducing-food-loss-and-waste-v1-0/",
  },
  {
    id: "unfccc-ams-iii-f-v12",
    code: "AMS-III.F",
    registry: "UNFCCC CDM",
    title: "Avoidance of methane emissions through composting",
    version: "12.0",
    sector: "Waste",
    officialStatus: "Active",
    reviewedOn: "21 Nov 2026",
    officialScope:
      "Covers controlled aerobic composting and proper application of compost, subject to its eligibility and monitoring conditions.",
    crevyStatus: "Project fit not assessed",
    sourceUrl:
      "https://cdm.unfccc.int/methodologies/DB/NZ83KB7YHBIA7HL2U1PCNAOCHPUQYX",
  },
];
