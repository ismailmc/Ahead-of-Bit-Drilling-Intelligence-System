'use client';

import React from 'react';
import { RiskForecastItem, RiskHorizon, ActiveWellTelemetry } from '../lib/types';

interface AheadOfBitIntelligencePanelProps {
  telemetry: ActiveWellTelemetry;
  selectedHorizon: RiskHorizon;
  onSelectHorizon: (h: RiskHorizon) => void;
  risks: RiskForecastItem[];
  criticalWindow: [number, number];
  analogousCount: number;
  onOpenExplainability: () => void;
  onOpenMitigations: () => void;
  onOpenFeedback: () => void;
}

export const AheadOfBitIntelligencePanel: React.FC<AheadOfBitIntelligencePanelProps> = ({
  telemetry,
  selectedHorizon,
  onSelectHorizon,
  risks,
  criticalWindow,
  analogousCount,
  onOpenExplainability,
  onOpenMitigations,
  onOpenFeedback
}) => {
  const primaryRisk = risks[0];
  const isHighAlert = primaryRisk && (primaryRisk.level === 'HIGH' || primaryRisk.level === 'CRITICAL');

  const getLevelStyle = (level: RiskForecastItem['level']) => {
    switch (level) {
      case 'CRITICAL':
        return {
          badge: 'bg-rust-700 text-white border-rust-900',
          bar: 'bg-rust-600',
          text: 'text-rust-700'
        };
      case 'HIGH':
        return {
          badge: 'bg-rust-600 text-white border-rust-800',
          bar: 'bg-rust-500',
          text: 'text-rust-600'
        };
      case 'MODERATE':
        return {
          badge: 'bg-ochre-600 text-white border-ochre-800',
          bar: 'bg-ochre-500',
          text: 'text-ochre-700'
        };
      case 'LOW':
      default:
        return {
          badge: 'bg-stone-200 text-stone-700 border-stone-400',
          bar: 'bg-stone-400',
          text: 'text-stone-600'
        };
    }
  };

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21]">
      {/* Header with Horizon Selector */}
      <div className="px-3 py-2 bg-[#eae7dc] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-mono font-bold">
            A
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-tight text-stone-900">
            AHEAD-OF-BIT INTELLIGENCE MATRIX
          </span>
          <span className="text-stone-400">|</span>
          <span className="text-[11px] font-mono text-stone-600">
            LOOKAHEAD WINDOW: <span className="font-bold text-stone-900">{selectedHorizon.replace('_', ' ')}</span>
          </span>
        </div>

        {/* Technical Horizon Switcher Tabs */}
        <div className="flex items-center border border-[#cfcbbf] divide-x divide-[#cfcbbf] bg-[#f4f2ea] text-xs font-mono">
          {(['NEXT_50M', 'NEXT_100M', 'NEXT_200M'] as RiskHorizon[]).map((h) => (
            <button
              key={h}
              onClick={() => onSelectHorizon(h)}
              className={`px-2.5 py-1 transition-colors ${
                selectedHorizon === h
                  ? 'bg-stone-900 text-white font-bold'
                  : 'text-stone-700 hover:bg-[#eae6db]'
              }`}
            >
              {h.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-3">
        {/* Top Critical Status Banner */}
        <div className={`p-3 border mb-3 flex flex-wrap items-center justify-between gap-4 font-mono ${
          isHighAlert 
            ? 'bg-[#fcf0ed] border-rust-400 text-rust-900' 
            : 'bg-[#f3f6f4] border-emerald-300 text-stone-800'
        }`}>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border ${
                isHighAlert ? 'bg-rust-700 text-white border-rust-900' : 'bg-emerald-700 text-white border-emerald-900'
              }`}>
                {isHighAlert ? 'OPERATIONAL ADVISORY: ELEVATED RISK' : 'NORMAL DRILLING REGIME'}
              </span>
              <span className="text-xs font-bold">
                {isHighAlert 
                  ? 'HIGH STUCK-PIPE & PACK-OFF RISK PREDICTED IN UPCOMING INTERVAL' 
                  : 'STABLE PARAMETERS RECORDED IN UPPER BARAIL'}
              </span>
            </div>
            <div className="text-[11px] text-stone-600 flex flex-wrap gap-4">
              <span>CRITICAL WINDOW: <strong className="text-stone-900">{criticalWindow[0]} – {criticalWindow[1]} m MD</strong></span>
              <span>WARNING LEAD DISTANCE: <strong className="text-stone-900">~{Math.max(10, Math.round(criticalWindow[0] - telemetry.md))} m</strong></span>
              <span>HISTORICAL EVIDENCE STRENGTH: <strong className="text-stone-900">HIGH ({analogousCount} comparable wells)</strong></span>
            </div>
          </div>

          {/* Quick Action Button Group */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenExplainability}
              className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-mono font-semibold border border-stone-700 flex items-center gap-1.5"
            >
              <span>WHY THIS ALERT?</span>
              <span className="text-[10px] text-stone-400">(SHAP)</span>
            </button>
            <button
              onClick={onOpenMitigations}
              className="px-2.5 py-1.5 bg-[#eae7dc] hover:bg-[#dad5c8] text-stone-800 text-xs font-mono font-medium border border-[#cfcbbf]"
            >
              HISTORICAL MITIGATIONS
            </button>
            <button
              onClick={onOpenFeedback}
              className="px-2.5 py-1.5 bg-[#eae7dc] hover:bg-[#dad5c8] text-stone-800 text-xs font-mono font-medium border border-[#cfcbbf]"
            >
              LOG FEEDBACK
            </button>
          </div>
        </div>

        {/* Structured Technical Risk Breakdown Rows */}
        <div className="border border-[#dad5c8] divide-y divide-[#dad5c8]">
          <div className="grid grid-cols-12 px-3 py-1.5 bg-[#f0ede4] text-[10px] font-mono font-semibold text-stone-600 uppercase tracking-wider">
            <div className="col-span-4">PREDICTED RISK TYPE</div>
            <div className="col-span-2">SEVERITY LEVEL</div>
            <div className="col-span-2 text-right">PROBABILITY</div>
            <div className="col-span-2 text-center">LEAD DIST</div>
            <div className="col-span-2 text-right">EVIDENCE SET</div>
          </div>

          {risks.map((risk) => {
            const styles = getLevelStyle(risk.level);
            return (
              <div
                key={risk.type}
                className="grid grid-cols-12 px-3 py-2 items-center text-xs font-mono hover:bg-[#f7f5ed] transition-colors"
              >
                {/* Risk Name */}
                <div className="col-span-4 font-sans font-medium text-stone-900 flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${styles.bar}`}></span>
                  <span>{risk.label}</span>
                </div>

                {/* Severity Badge */}
                <div className="col-span-2">
                  <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase border ${styles.badge}`}>
                    {risk.level}
                  </span>
                </div>

                {/* Probability Technical Bar & Value */}
                <div className="col-span-2 flex items-center justify-end gap-2">
                  <div className="w-16 h-2 bg-[#e2decfa0] border border-[#cfcbbf] overflow-hidden">
                    <div
                      className={`h-full ${styles.bar}`}
                      style={{ width: `${risk.probabilityPct}%` }}
                    ></div>
                  </div>
                  <span className={`font-bold tabular-nums ${styles.text}`}>
                    {risk.probabilityPct}%
                  </span>
                </div>

                {/* Lead Distance */}
                <div className="col-span-2 text-center text-stone-700 tabular-nums">
                  ~{risk.leadDistanceM} m
                </div>

                {/* Strongest Historical Evidence Anchor */}
                <div className="col-span-2 text-right text-stone-600 text-[11px]">
                  <span className="font-semibold text-stone-900">{risk.strongestEvidenceWellId}</span>
                  <span className="text-stone-400 text-[10px]"> ({risk.analogousWellCount} wells)</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Engineering Caution Notice Footer */}
        <div className="mt-2 text-[10px] font-mono text-stone-500 flex items-center justify-between">
          <span>* System operates under human-in-the-loop decision support paradigm. Operational commands remain engineer responsibility.</span>
          <span>Confidence: HIGH (94% baseline calibrated against Assam Basin WCR database)</span>
        </div>
      </div>
    </div>
  );
};
