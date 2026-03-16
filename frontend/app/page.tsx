"use client";
import { useState } from "react";
import IncidentForm from "@/components/IncidentForm";
import ResponseCards from "@/components/ResponseCards";

export default function Home() {
  const [plan, setPlan] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-slate-200">
      {/* Header */}
      <header className="border-b border-[#1e2d4a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🆘</span>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">NovaRelief</h1>
            <p className="text-xs text-slate-400">Multimodal AI Emergency Response Planner · Powered by Amazon Nova</p>
          </div>
        </div>
        <div className="text-xs text-slate-500 hidden md:block">
          #AmazonNova · Amazon Nova AI Hackathon
        </div>
      </header>

      {/* Main layout */}
      <div className="flex h-[calc(100vh-65px)]">
        {/* Left panel — input form */}
        <div className="w-[400px] shrink-0 border-r border-[#1e2d4a] overflow-y-auto p-5">
          <IncidentForm onResult={setPlan} onLoading={setLoading} loading={loading} />
        </div>

        {/* Right panel — response cards */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
              <p className="text-slate-400 text-sm">Amazon Nova is analyzing incident data...</p>
            </div>
          )}

          {!loading && !plan && (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <span className="text-6xl opacity-20">🗺️</span>
              <p className="text-slate-500 text-sm max-w-sm">
                Enter an incident description and click <strong className="text-orange-400">Run Analysis</strong> to generate an AI-powered 24-hour emergency response plan.
              </p>
              <p className="text-slate-600 text-xs">
                Use the <strong className="text-slate-500">Load Demo Scenario</strong> button to try a sample California flood event.
              </p>
            </div>
          )}

          {!loading && plan && (
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Response Plan</h2>
                <button
                  onClick={() => setPlan(null)}
                  className="text-xs text-slate-500 hover:text-slate-300 transition"
                >
                  ✕ Clear
                </button>
              </div>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <ResponseCards plan={plan as any} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
