"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "scope", label: "1. Scope and Applicability" },
  { id: "roles", label: "2. Roles and Responsibilities" },
  { id: "security", label: "3. Security Measures" },
];

export default function DataProcessingAgreementPage() {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

  useEffect(() => {
    const updateActiveSection = () => {
      let current = SECTIONS[0].id;
      for (const section of SECTIONS) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 160) {
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen pb-24 selection:bg-slate-900 selection:text-white">
      <section className="bg-white border-b border-slate-200 pt-32 pb-16">
        <div className="max-w-page mx-auto px-6 lg:px-10">
          <div className="max-w-4xl">
            <div className="flex items-center gap-4 mb-12">
              <span className="w-2 h-2 bg-slate-900 shrink-0" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Governance Protocol
              </span>
            </div>
            <h1 className="font-serif text-5xl md:text-7xl text-slate-900 tracking-tight leading-[1.05] mb-8">
              Data Processing <br />
              <span className="italic text-slate-500">Agreement.</span>
            </h1>
            <p className="max-w-2xl text-lg font-light leading-relaxed text-slate-600">
              This agreement describes how Foovante Global processes personal
              data on a customer&apos;s behalf when providing Crevy services.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-page mx-auto px-6 lg:px-10 py-16">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <aside>
            <div className="lg:sticky lg:top-32">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 border-b border-slate-200 pb-4">
                Protocol Index
              </p>
              <nav aria-label="Agreement sections" className="space-y-1">
                {SECTIONS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    aria-current={
                      activeSection === section.id ? "location" : undefined
                    }
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "block border-l-2 pl-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors",
                      activeSection === section.id
                        ? "border-slate-900 text-slate-900 bg-white"
                        : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60",
                    )}
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <article className="min-w-0 bg-white border border-slate-200 p-6 md:p-12 xl:p-16">
            <div className="max-w-prose mb-16 bg-slate-50 border border-slate-200 p-6 text-slate-600 text-sm leading-relaxed">
              This agreement is designed to meet the requirements of
              Ghana&apos;s Data Protection Act (Act 843) and the EU General Data
              Protection Regulation (GDPR).
            </div>

            <div className="space-y-16">
              <AgreementSection id="scope" title={SECTIONS[0].label}>
                <p>
                  This agreement applies where and to the extent that Foovante
                  Global processes personal data on behalf of the customer while
                  providing the services.
                </p>
              </AgreementSection>

              <AgreementSection id="roles" title={SECTIONS[1].label}>
                <p>
                  For this processing of personal data, the customer is the data
                  controller and Foovante Global is the data processor.
                </p>
              </AgreementSection>

              <AgreementSection id="security" title={SECTIONS[2].label}>
                <p>
                  Foovante Global shall implement appropriate technical and
                  organisational measures to provide a level of security
                  appropriate to the risk.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-900 mb-2">
                      Encryption
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Institutional data is encrypted at rest using AES-256 and
                      in transit using TLS 1.3.
                    </p>
                  </div>
                  <div className="border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-900 mb-2">
                      Access control
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Role-based access controls limit sensitive data access to
                      authorised personnel.
                    </p>
                  </div>
                </div>
              </AgreementSection>
            </div>

            <div className="mt-16 border-t border-slate-200 pt-6">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">
                Related policies
              </h2>
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-700">
                <Link
                  className="underline underline-offset-4 hover:text-slate-900"
                  href="/privacy-policy"
                >
                  Privacy Policy
                </Link>
                <Link
                  className="underline underline-offset-4 hover:text-slate-900"
                  href="/terms-of-service"
                >
                  Terms of Service
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

function AgreementSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32">
      <h2 className="font-serif text-3xl md:text-4xl text-slate-900 mb-6 border-b-2 border-slate-900 pb-4 tracking-tight">
        {title}
      </h2>
      <div className="max-w-prose space-y-4 text-slate-600 leading-relaxed font-light text-base md:text-lg">
        {children}
      </div>
    </section>
  );
}
