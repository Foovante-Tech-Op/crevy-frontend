"use client";

import {
  ArrowRightIcon,
  CheckCircle,
  Link as LinkIcon,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import BackButton from "../_components/BackButton";
import RegisterForm from "../_components/RegisterForm";

const VALUE_PROPS = [
  { value: "100%", label: "dMRV Verified", icon: ShieldCheck },
  { value: "Polygon", label: "Immutable Ledger", icon: LinkIcon },
  { value: "Direct", label: "Developer Liquidity", icon: CheckCircle },
];

// Simple loading skeleton to show while the form client-hydrates
const RegisterFormSkeleton = () => (
  <div className="space-y-5 animate-pulse w-full">
    <div className="space-y-2">
      <div className="h-4 bg-slate-100 rounded w-1/4" />
      <div className="h-11 bg-slate-100 rounded-lg w-full" />
    </div>
    <div className="space-y-2">
      <div className="h-4 bg-slate-100 rounded w-1/4" />
      <div className="h-11 bg-slate-100 rounded-lg w-full" />
    </div>
    <div className="space-y-2">
      <div className="h-4 bg-slate-100 rounded w-1/3" />
      <div className="h-11 bg-slate-100 rounded-lg w-full" />
    </div>
    <div className="h-11 bg-slate-200 rounded-lg w-full mt-6" />
  </div>
);

const RegisterPage = () => {
  return (
    <div className="auth-full-bleed w-full min-h-[100dvh] flex flex-col bg-slate-50 font-sans selection:bg-brand selection:text-slate-900 lg:h-[100dvh] lg:flex-row lg:overflow-hidden">
      {/* ── Left: Editorial Media Panel ───────────────────────── */}
      <div className="relative h-40 shrink-0 overflow-hidden bg-foreground sm:h-48 lg:h-auto lg:min-h-0 lg:w-[54%] xl:w-[58%]">
        <Image
          src="https://images.pexels.com/photos/418831/pexels-photo-418831.jpeg"
          alt="Aerial view of lush green forest"
          fill
          priority
          className="object-cover opacity-75 lg:opacity-40 mix-blend-luminosity"
          sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 54vw, 100vw"
        />

        {/* Strict Editorial Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/50 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between w-full p-6 sm:p-8 lg:p-12 xl:p-20 h-full">
          <div className="inline-flex items-center gap-3">
            <div className="w-8 h-[1px] bg-brand"></div>
            <span className="text-brand text-[10px] font-mono font-bold tracking-[0.2em] uppercase">
              Global Carbon Infrastructure
            </span>
          </div>

          <div className="space-y-3 lg:space-y-8 max-w-2xl mt-auto lg:mb-16">
            <h2 className="text-xl sm:text-2xl lg:text-5xl xl:text-7xl font-bold text-white leading-[1.05] tracking-tight">
              Turn net-zero obligations into{" "}
              <span className="text-brand italic font-light">
                mathematical proof.
              </span>
            </h2>
            <p className="hidden lg:block text-slate-300 font-light text-lg xl:text-xl leading-relaxed max-w-xl">
              Access the only carbon liquidity pool that fuses digital
              Measurement, Reporting, and Verification (dMRV) with permanent
              cryptographic anchoring.
            </p>
          </div>

          {/* Terminal Stats Strip */}
          <div className="hidden lg:grid grid-cols-3 gap-px bg-slate-800 border border-slate-800 rounded-none">
            {VALUE_PROPS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={idx}
                  className="bg-foreground p-6 flex flex-col justify-between h-32 group rounded-none"
                >
                  <div className="flex justify-between items-start">
                    <p className="text-white font-mono font-bold text-2xl leading-none tabular-nums">
                      {stat.value}
                    </p>
                    <Icon className="w-4 h-4 text-slate-600 group-hover:text-brand transition-colors" />
                  </div>
                  <p className="text-slate-500 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Right: Form Panel ──────────────────────────────────────────────── */}
      <div className="relative flex flex-1 flex-col w-full lg:w-[46%] xl:w-[42%] lg:flex-none bg-white px-8 2xl:px-10 py-12 lg:h-full lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-center justify-between mb-16 shrink-0 border-b border-slate-200 pb-6">
          <Link
            href="/"
            className="font-bold text-3xl text-slate-900 tracking-tight"
          >
            Crevy<span className="text-brand">.</span>
          </Link>
          <Link
            href="/login"
            className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-2"
          >
            Login <ArrowRightIcon className="w-3 h-3 text-brand" />
          </Link>
        </div>

        <BackButton href="/" label="Back to Home" className="mb-8 -mt-8" />

        <div className="flex flex-1 flex-col w-full mx-auto justify-center max-w-xl xl:max-w-2xl 2xl:max-w-3xl min-[125rem]:max-w-4xl">
          {/* <div className="mb-10">
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight leading-none mb-3">
              Register Entity<span className="text-brand">.</span>
            </h1>
            <p className="text-sm text-slate-500 font-light leading-relaxed">
              Register your organization to access the verified carbon registry
              and act on its cryptographic behalf.
            </p>
          </div> */}

          {/* Wrap the form in Suspense to allow static build rendering */}
          <Suspense fallback={<RegisterFormSkeleton />}>
            <RegisterForm className="max-w-none" />
          </Suspense>

          <div className="mt-12 pt-8 border-t border-slate-200 text-center">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-[0.2em] leading-relaxed">
              By initializing, you accept the{" "}
              <Link
                href="/terms"
                className="text-slate-900 hover:text-brand transition-colors underline underline-offset-4"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-slate-900 hover:text-brand transition-colors underline underline-offset-4"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
