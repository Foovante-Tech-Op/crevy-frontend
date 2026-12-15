"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function ThePitchSection() {
  return (
    <section className="bg-slate-50 py-20 md:py-28">
      <div className="mx-auto max-w-page space-y-24 px-6 lg:px-10">
        {/* ── 1. PROJECT OWNERS (Supply) ── */}
        <PitchBlock
          variant="developer"
          tag="For Project Developers (Supply)"
          headline={
            <>
              Smart Carbon,
              <br />
              <span className="text-brand">Real Value.</span>
            </>
          }
          painPoint="Complex verification hurdles, delayed issuances, and fragmented buyer networks."
          bullets={[
            {
              title: "Diverse Buyer Network",
              desc: "Connect with a global network of corporate counterparties committed to genuine climate action and high-integrity environmental assets.",
            },
            {
              title: "Reduced Verification Timeline",
              desc: "Minimize the lag from project audit to credit issuance. Our platform streamlines dMRV data ingestion and registry processing.",
            },
            {
              title: "Lifecycle Technical Support",
              desc: "Receive dedicated operational and technical guidance from project inception through the asset's entire verifiable lifetime.",
            },
          ]}
        />

        {/* ── 2. ORGANIZATIONS (Demand) ── */}
        <PitchBlock
          variant="buyer"
          tag="For Corporate Buyers (Demand)"
          headline={
            <>
              Retire with <span className="text-brand">Confidence.</span>
              <br />
              Defend Your ESG Report.
            </>
          }
          painPoint="Fear of reputational risk, double counting, and low-quality junk credits."
          bullets={[
            {
              title: "Radical Transparency",
              desc: "Track every credit from project audit to public retirement. No double counting. No ambiguity.",
            },
            {
              title: "Quality First",
              desc: "We only list credits that meet Core Carbon Principles (CCP) or equivalent gold standards. Zero 'junk credits'.",
            },
            {
              title: "Instant Retirement",
              desc: "Generate a public, immutable retirement certificate ready for your annual sustainability audit.",
            },
            {
              title: "Portfolio Diversification",
              desc: "Choose from Nature-Based (REDD+, Blue Carbon), Tech-Based (DAC), or Renewable Energy.",
            },
          ]}
        />

        {/* ── 3. AUDITORS (Credibility) ── */}
        <PitchBlock
          variant="auditor"
          tag="For Auditors & Verifiers (Credibility)"
          headline={
            <>
              The Data Framework
              <br />
              You Can Actually <span className="text-white">Trust.</span>
            </>
          }
          painPoint="Inconsistent data standards and difficulty tracking historical provenance."
          bullets={[
            {
              title: "Immutable Audit Trail",
              desc: "Every transaction (issuance, transfer, retirement) is time-stamped and mathematically unchangeable.",
            },
            {
              title: "Standardized Data Schema",
              desc: "Our API outputs data in strict alignment with GHG Protocol and SBTi reporting requirements.",
            },
            {
              title: "No Retroactive Changes",
              desc: "Unlike standard spreadsheets, our registry prevents historical data manipulation post-anchor.",
            },
            {
              title: "Open Source Verification",
              desc: "Auditors receive read-only cryptographic access to project monitoring reports and serial hashes.",
            },
          ]}
        />
      </div>
    </section>
  );
}

type PitchBenefit = {
  title: string;
  desc: string;
};

type PitchBlockProps = {
  variant: "developer" | "buyer" | "auditor";
  tag: string;
  headline: ReactNode;
  painPoint: string;
  bullets: PitchBenefit[];
};

function PitchBlock(props: PitchBlockProps) {
  if (props.variant === "developer") {
    return <DeveloperPitchBlock {...props} />;
  }

  if (props.variant === "buyer") {
    return <BuyerPitchBlock {...props} />;
  }

  return <AuditorPitchBlock {...props} />;
}

function usePitchReveal() {
  const shouldReduceMotion = useReducedMotion();

  return {
    initial: shouldReduceMotion ? false : { y: 20 },
    whileInView: { y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: 0.6 },
  } as const;
}

type PitchLayoutProps = Omit<PitchBlockProps, "variant">;

function DeveloperPitchBlock({
  tag,
  headline,
  painPoint,
  bullets,
}: PitchLayoutProps) {
  const revealProps = usePitchReveal();

  return (
    <motion.div
      {...revealProps}
      aria-labelledby="developer-pitch-title"
      className="relative isolate grid overflow-hidden border border-slate-800 bg-[#131927] text-white shadow-2xl shadow-slate-950/10 lg:grid-cols-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-44 hidden h-[34rem] w-[34rem] rounded-full bg-brand/10 blur-3xl lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-40 hidden h-[34rem] w-[34rem] rounded-full border border-brand/15 lg:block"
      >
        <div className="absolute inset-12 rounded-full border border-brand/10" />
        <div className="absolute inset-24 rounded-full border border-white/5" />
        <div className="absolute inset-36 rounded-full border border-brand/10" />
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-16 border-b border-slate-700/80 p-7 sm:p-10 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-12 xl:p-14">
        <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">
          <span className="h-2 w-2 bg-brand shadow-[0_0_16px_rgba(255,173,51,0.7)]" />
          {tag}
        </p>

        <div>
          <h2
            id="developer-pitch-title"
            className="mb-8 text-[clamp(2.5rem,4.7vw,4.5rem)] font-extrabold leading-[0.94] tracking-[-0.055em] text-white"
          >
            {headline}
          </h2>

          <div className="bg-white/[0.04] p-4 sm:p-5">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
              Industry Pain Point:
            </p>
            <p className="max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
              {painPoint}
            </p>
          </div>
        </div>
      </div>

      <ol className="relative z-10 flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12 xl:p-14">
        {bullets.map((benefit, index) => (
          <li
            key={benefit.title}
            className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-5 border-b border-slate-700/80 py-7 first:pt-0 last:border-b-0 last:pb-0 sm:gap-x-7 sm:py-9 lg:grid-cols-[2.5rem_minmax(0,0.9fr)_minmax(0,1.2fr)]"
          >
            <span
              aria-hidden="true"
              className="pt-1 font-mono text-xs tabular-nums text-brand"
            >
              0{index + 1}
            </span>
            <h3 className="text-base font-bold leading-snug tracking-tight text-white sm:text-lg">
              {benefit.title}
            </h3>
            <p className="col-start-2 mt-2 text-sm leading-relaxed text-slate-300 lg:col-start-auto lg:mt-0">
              {benefit.desc}
            </p>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}

function BuyerPitchBlock({
  tag,
  headline,
  painPoint,
  bullets,
}: PitchLayoutProps) {
  const revealProps = usePitchReveal();

  return (
    <motion.div
      {...revealProps}
      aria-labelledby="buyer-pitch-title"
      className="relative isolate grid overflow-hidden border border-[#d8d3c8] bg-[#f2efe7] text-slate-900 shadow-xl shadow-slate-950/5 lg:grid-cols-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 h-[30rem] w-[30rem] rounded-full border border-brand/15"
      />
      <div className="relative z-10 flex flex-col justify-between gap-14 border-b border-[#d8d3c8] p-7 sm:p-10 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:items-end lg:border-b-0 lg:border-l lg:p-12 lg:text-right xl:p-14">
        <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 lg:justify-end">
          <span className="h-2 w-2 bg-brand" />
          {tag}
        </p>

        <div className="w-full">
          <h2
            id="buyer-pitch-title"
            className="mb-8 text-[clamp(2.5rem,4.7vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.045em]"
          >
            {headline}
          </h2>

          <div className="bg-white/60 p-4 sm:p-5">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-700">
              Industry Pain Point:
            </p>
            <p className="max-w-md text-sm leading-relaxed text-slate-700 sm:text-base lg:ml-auto">
              {painPoint}
            </p>
          </div>
        </div>
      </div>

      <ol className="relative z-10 grid gap-px bg-[#d8d3c8] p-px sm:grid-cols-2 lg:col-span-7 lg:col-start-1 lg:row-start-1">
        {bullets.map((benefit, index) => (
          <li
            key={benefit.title}
            className="flex min-h-[230px] flex-col bg-[#f8f6f0] p-6 sm:p-8 lg:p-9"
          >
            <span
              aria-hidden="true"
              className="mb-7 font-mono text-xs tabular-nums text-brand"
            >
              0{index + 1}
            </span>
            <h3 className="mb-3 text-lg font-bold leading-snug tracking-tight text-slate-900">
              {benefit.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {benefit.desc}
            </p>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}

function AuditorPitchBlock({
  tag,
  headline,
  painPoint,
  bullets,
}: PitchLayoutProps) {
  const revealProps = usePitchReveal();

  return (
    <motion.div
      {...revealProps}
      aria-labelledby="auditor-pitch-title"
      className="relative isolate grid overflow-hidden border border-[#a8440e] bg-[#c55312] text-black shadow-2xl shadow-slate-950/10 lg:grid-cols-12"
    >
      <div className="relative z-10 flex flex-col justify-between gap-14 border-b border-[#a8440e] p-7 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-12 xl:p-14 min-[1920px]:p-16">
        <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em]">
          <span className="h-2 w-2 bg-white" />
          {tag}
        </p>

        <div>
          <h2
            id="auditor-pitch-title"
            className="mb-8 text-[clamp(2rem,3.2vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.05em] min-[1920px]:text-[clamp(3.25rem,2.8vw,4.5rem)]"
          >
            {headline}
          </h2>

          <div className="bg-white/15 p-4 sm:p-5">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em]">
              Industry Pain Point:
            </p>
            <p className="max-w-md text-sm leading-relaxed sm:text-base">
              {painPoint}
            </p>
          </div>
        </div>
      </div>

      <ol className="relative z-10 grid grid-cols-2 gap-px bg-[#a8440e] p-px lg:col-span-7">
        {bullets.map((benefit, index) => (
          <li
            key={benefit.title}
            className="flex min-w-0 flex-col bg-[#c55312] p-4 sm:p-7 lg:p-8 min-[1920px]:p-12"
          >
            <span
              aria-hidden="true"
              className="mb-5 font-mono text-xs tabular-nums"
            >
              0{index + 1}
            </span>
            <h3 className="mb-3 text-base font-bold leading-snug tracking-tight sm:text-lg min-[1920px]:text-2xl">
              {benefit.title}
            </h3>
            <p className="max-w-prose text-sm leading-relaxed min-[1920px]:text-lg">
              {benefit.desc}
            </p>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}
