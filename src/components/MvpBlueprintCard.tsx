/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Sparkles, Calendar, Layers, HardDrive, Download, CheckSquare, Terminal } from "lucide-react";
import { MvpPlan } from "../types";

interface MvpBlueprintCardProps {
  plan: MvpPlan;
  onSelectConsultation?: () => void;
}

export default function MvpBlueprintCard({ plan, onSelectConsultation }: MvpBlueprintCardProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div id={`blueprint-${plan.title.replace(/\s+/g, '-').toLowerCase()}`} className="w-full relative overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0A] p-6 shadow-2xl transition-all duration-300">
      {/* Subtle Warm Amber ambient background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Blueprint Header */}
      <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/5 pb-4 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-medium tracking-widest bg-amber-200/5 text-amber-200 border border-amber-200/20 uppercase mb-2">
            System Design Specification
          </span>
          <h3 className="text-xl sm:text-2xl font-semibold font-serif text-white tracking-tight">
            {plan.title || "Untitled Blueprint Spec"}
          </h3>
          <p className="text-xs text-stone-400 mt-1 flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-200" />
            Target Persona: <span className="text-stone-200">{plan.targetUser || "General Business Audience"}</span>
          </p>
        </div>

        <button 
          onClick={handlePrint}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-900 border border-stone-800 hover:border-amber-200/30 hover:bg-stone-800 text-stone-300 hover:text-amber-200 text-xs font-mono font-medium transition-all"
          title="Print or Save Blueprint PDF"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Left Column: Core Product Features */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-stone-400 font-mono text-xs tracking-widest uppercase font-semibold">
            <CheckSquare className="w-4 h-4 text-amber-200" />
            <span>01 // Core MVP Features</span>
          </div>
          <div className="space-y-2.5">
            {plan.coreFeatures && plan.coreFeatures.length > 0 ? (
              plan.coreFeatures.map((feature, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-stone-300 pl-1">
                  <span className="text-amber-200 font-mono text-xs mt-0.5 font-bold">{(i + 1).toString().padStart(2, '0')}</span>
                  <span>{feature}</span>
                </div>
              ))
            ) : (
              <p className="text-stone-500 text-xs italic pl-1">No core features listed.</p>
            )}
          </div>
        </div>

        {/* Right Column: AI Leverage Capabilities */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-stone-400 font-mono text-xs tracking-widest uppercase font-semibold">
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>02 // AI Capabilities</span>
          </div>
          <div className="space-y-2.5 bg-stone-900/30 rounded-lg p-3.5 border border-white/5">
            {plan.aiCapabilities && plan.aiCapabilities.length > 0 ? (
              plan.aiCapabilities.map((capability, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm text-stone-305">
                  <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-amber-200 mt-2" />
                  <span>{capability}</span>
                </div>
              ))
            ) : (
              <p className="text-stone-500 text-xs italic">No advanced AI superpowers suggested.</p>
            )}
          </div>
        </div>
      </div>

      {/* Blueprint Footer: Metrics and Specs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/5 font-mono">
        <div className="bg-stone-900/40 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-1.5 text-stone-500 text-xs mb-1">
            <Calendar className="w-3.5 h-3.5 text-amber-200" />
            <span>Estimate Timeline</span>
          </div>
          <p className="text-sm font-semibold text-white">{plan.timelineWeeks || "2-3 weeks"}</p>
        </div>

        <div className="bg-stone-900/40 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-1.5 text-stone-500 text-xs mb-1">
            <HardDrive className="w-3.5 h-3.5 text-amber-200" />
            <span>Recommended Infra</span>
          </div>
          <p className="text-sm font-semibold text-white truncate" title={plan.deploymentPlan}>
            {plan.deploymentPlan || "Google Cloud Run / Vercel"}
          </p>
        </div>

        <div className="bg-stone-900/40 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-1.5 text-stone-500 text-xs mb-1">
            <Layers className="w-3.5 h-3.5 text-amber-200" />
            <span>Development Speed</span>
          </div>
          <p className="text-sm font-semibold text-white">Fast-Track MVP</p>
        </div>
      </div>

      {onSelectConsultation && (
        <div className="mt-5 pt-3 flex items-center justify-between gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-stone-500 text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" />
            <span>Lawal AI System Dev Ready</span>
          </div>
          <button
            onClick={onSelectConsultation}
            className="w-full sm:w-auto px-4 py-2.5 bg-amber-200 hover:bg-white text-black rounded text-xs font-mono font-semibold uppercase tracking-wider transition-all"
          >
            Review Feasibility with Lawal
          </button>
        </div>
      )}
    </div>
  );
}
