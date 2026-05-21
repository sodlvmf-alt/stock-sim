"use client";

import { useState } from "react";
import HistoricalSim from "@/components/HistoricalSim";
import LiveTrading from "@/components/LiveTrading";
import SeoIntro from "@/components/SeoIntro";

type Tab = "live" | "historical";

const TABS: { id: Tab; label: string }[] = [
  { id: "live", label: "실시간 모의투자" },
  { id: "historical", label: "과거 시뮬레이션" },
];

export default function AppShell() {
  const [tab, setTab] = useState<Tab>("live");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
              FomoSim
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              모의투자 · FOMO 시뮬레이터
            </h1>
            <p className="text-sm text-slate-400">
              fomosim.app · 교육용 (실제 투자 권유 아님)
            </p>
          </div>
          <a
            href="https://fomosim.app"
            className="hidden rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 sm:block"
          >
            fomosim.app
          </a>
        </div>

        <nav className="mx-auto flex max-w-5xl gap-1 px-4 pb-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-t-xl px-4 py-2.5 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="rounded-b-2xl rounded-tr-2xl bg-slate-100 p-4 text-slate-900 shadow-xl sm:p-6">
          {tab === "live" ? <LiveTrading /> : <HistoricalSim />}
          <SeoIntro />
        </div>
      </main>
    </div>
  );
}
