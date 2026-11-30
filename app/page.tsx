'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ActiveWellTelemetry, RiskHorizon } from '../lib/types';
import { INITIAL_ACTIVE_WELL } from '../lib/syntheticData';
import { createActiveWellState } from '../lib/simulator';
import { calculateAheadOfBitForecast } from '../lib/predictionEngine';
import { EngineeringHeader } from '../components/EngineeringHeader';
import { TelemetryRail } from '../components/TelemetryRail';
import { AheadOfBitTrack } from '../components/AheadOfBitTrack';
import { AheadOfBitIntelligencePanel } from '../components/AheadOfBitIntelligencePanel';
import { WhyThisAlertModal } from '../components/WhyThisAlertModal';
import { InteractiveMap } from '../components/InteractiveMap';
import { OffsetSimilarityView } from '../components/OffsetSimilarityView';
import { FormationCorrelationView } from '../components/FormationCorrelationView';
import { EventChainMotifView } from '../components/EventChainMotifView';
import { DocumentContradictionView } from '../components/DocumentContradictionView';
import { InstitutionalMemoryView } from '../components/InstitutionalMemoryView';

export default function OperationsWorkspacePage() {
  const [activeTab, setActiveTab] = useState<string>('OPERATIONS');
  const [telemetry, setTelemetry] = useState<ActiveWellTelemetry>(INITIAL_ACTIVE_WELL);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [selectedHorizon, setSelectedHorizon] = useState<RiskHorizon>('NEXT_100M');
  const [isExplainabilityOpen, setIsExplainabilityOpen] = useState<boolean>(false);
  const [decisionBulletinExported, setDecisionBulletinExported] = useState<boolean>(false);

  // Simulation timer ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic risk calculation
  const forecast = calculateAheadOfBitForecast(telemetry, selectedHorizon);

  // Play / Pause timer effect
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.round(1500 / simSpeed);
      timerRef.current = setInterval(() => {
        setTelemetry((prev) => {
          if (prev.md >= 2985) {
            setIsPlaying(false);
            return prev;
          }
          return createActiveWellState(prev.md + 0.4);
        });
      }, intervalMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, simSpeed]);

  // Simulator controls
  const handleTogglePlay = () => setIsPlaying(!isPlaying);

  const handleStep = (meters: number) => {
    setIsPlaying(false);
    setTelemetry((prev) => createActiveWellState(Math.min(3050, prev.md + meters)));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTelemetry(INITIAL_ACTIVE_WELL);
  };

  const handleJumpCheckpoint = (md: number) => {
    setIsPlaying(false);
    setTelemetry(createActiveWellState(md));
  };

  const handleExportBulletin = () => {
    setDecisionBulletinExported(true);
    setTimeout(() => setDecisionBulletinExported(false), 5000);
  };

  return (
    <div className="flex-1 flex flex-col w-full min-h-screen bg-[#f7f6f2] text-[#1c1e21]">
      {/* Top Engineering Workstation Header */}
      <EngineeringHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        telemetry={telemetry}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onStep={handleStep}
        onReset={handleReset}
        onJumpCheckpoint={handleJumpCheckpoint}
        simSpeed={simSpeed}
        onChangeSimSpeed={setSimSpeed}
      />

      {/* Main Persistent Telemetry Rail */}
      <TelemetryRail telemetry={telemetry} />

      {/* Bulletin Export Notice */}
      {decisionBulletinExported && (
        <div className="px-4 py-2 bg-emerald-800 text-white font-mono text-xs flex items-center justify-between">
          <span>✓ eRTMAC DECISION SUPPORT BULLETIN GENERATED: Logged Ahead-of-Bit advisory for interval 2950–2990m MD to rig dispatch ledger.</span>
          <span className="text-[10px] text-emerald-200">REF: OIL-NHKT-BULLETIN-{Math.round(telemetry.md)}</span>
        </div>
      )}

      {/* Main Workspace Canvas by Active Tab */}
      <main className="flex-1 p-3 space-y-3 max-w-[1720px] mx-auto w-full">
        {activeTab === 'OPERATIONS' && (
          <div className="space-y-3">
            {/* 1. Ahead-of-Bit Depth Track (The defining visual) */}
            <AheadOfBitTrack
              telemetry={telemetry}
              primaryRisk={forecast.primaryRisk}
              onSelectIncident={() => setIsExplainabilityOpen(true)}
            />

            {/* 2. Ahead-of-Bit Intelligence Matrix */}
            <AheadOfBitIntelligencePanel
              telemetry={telemetry}
              selectedHorizon={selectedHorizon}
              onSelectHorizon={setSelectedHorizon}
              risks={forecast.allRisks}
              criticalWindow={forecast.criticalWindow}
              analogousCount={forecast.analogousEvidenceCount}
              onOpenExplainability={() => setIsExplainabilityOpen(true)}
              onOpenMitigations={() => setActiveTab('INSTITUTIONAL_MEMORY')}
              onOpenFeedback={() => setActiveTab('INSTITUTIONAL_MEMORY')}
            />

            {/* Bottom 2-Column Split: Active Event-Chain & Top Analogous Well Highlights */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 font-mono text-xs">
              {/* Event Chain Quick Strip */}
              <div className="lg:col-span-6 p-3 bg-[#fbfaf6] border border-[#cfcbbf] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#dad5c8] font-bold text-stone-900">
                    <span>LIVE EVENT-CHAIN STATUS</span>
                    <button
                      onClick={() => setActiveTab('EVENTS_MOTIFS')}
                      className="text-stone-500 hover:text-stone-900 text-[10px] underline"
                    >
                      VIEW FULL MOTIF WORKSPACE →
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {forecast.eventChain.slice(0, 4).map((stage) => (
                      <div
                        key={stage.id}
                        className="flex items-center justify-between p-1.5 bg-[#f4f2ea] border border-[#e2decfa0]"
                      >
                        <span className="font-semibold text-stone-800">{stage.stageName}</span>
                        <span className={`px-1.5 py-0.2 text-[9px] font-bold border ${
                          stage.status === 'OBSERVED' ? 'bg-emerald-700 text-white border-emerald-900' :
                          (stage.status === 'DEVELOPING' ? 'bg-ochre-600 text-white border-ochre-800' : 'bg-rust-700 text-white border-rust-900')
                        }`}>
                          {stage.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2 text-[10px] text-stone-500">
                  Current stage reflects active telemetry gradient matching pre-incident pack-off envelope.
                </div>
              </div>

              {/* Quick Offset Evidence Anchors */}
              <div className="lg:col-span-6 p-3 bg-[#fbfaf6] border border-[#cfcbbf] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#dad5c8] font-bold text-stone-900">
                    <span>TOP HISTORICAL ANALOGUE OFFSET WELLS</span>
                    <button
                      onClick={() => setActiveTab('OFFSET_INTELLIGENCE')}
                      className="text-stone-500 hover:text-stone-900 text-[10px] underline"
                    >
                      OPEN GIS MAP & SIMILARITY ENGINE →
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between p-1.5 bg-[#f4f2ea] border border-[#e2decfa0]">
                      <div>
                        <strong className="text-stone-900">OIL-W017 (NHKT-318)</strong>
                        <span className="text-stone-500 text-[10px]"> — 2.1 km | Stuck pipe at 2974m MD</span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 font-bold border border-emerald-300 text-[10px]">
                        92% ANALOGUE
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-1.5 bg-[#f4f2ea] border border-[#e2decfa0]">
                      <div>
                        <strong className="text-stone-900">OIL-W024 (MRN-184)</strong>
                        <span className="text-stone-500 text-[10px]"> — 4.8 km | Severe pack-off at 3011m MD</span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 font-bold border border-emerald-300 text-[10px]">
                        88% ANALOGUE
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-1.5 bg-[#f4f2ea] border border-[#e2decfa0]">
                      <div>
                        <strong className="text-stone-900">OIL-W031 (NHKT-329)</strong>
                        <span className="text-stone-500 text-[10px]"> — 3.4 km | Torque anomaly at 2958m MD</span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-900 font-bold border border-blue-300 text-[10px]">
                        81% ANALOGUE
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-[10px] text-stone-500 flex justify-between">
                  <span>Ground truth records linked to original DDR & WCR archives.</span>
                  <button
                    onClick={handleExportBulletin}
                    className="text-stone-800 font-bold hover:underline"
                  >
                    [EXPORT ADVISORY BULLETIN]
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. OFFSET INTELLIGENCE WORKSPACE */}
        {activeTab === 'OFFSET_INTELLIGENCE' && (
          <div className="space-y-3">
            <InteractiveMap telemetry={telemetry} />
            <OffsetSimilarityView telemetry={telemetry} />
          </div>
        )}

        {/* 3. FORMATIONS WORKSPACE */}
        {activeTab === 'FORMATIONS' && (
          <FormationCorrelationView telemetry={telemetry} />
        )}

        {/* 4. EVENTS & MOTIFS WORKSPACE */}
        {activeTab === 'EVENTS_MOTIFS' && (
          <EventChainMotifView telemetry={telemetry} eventChain={forecast.eventChain} />
        )}

        {/* 5. DOCUMENTS & REPORT CONTRADICTIONS WORKSPACE */}
        {activeTab === 'DOCUMENTS' && (
          <DocumentContradictionView />
        )}

        {/* 6. INSTITUTIONAL MEMORY & HISTORICAL MITIGATIONS WORKSPACE */}
        {activeTab === 'INSTITUTIONAL_MEMORY' && (
          <InstitutionalMemoryView />
        )}
      </main>

      {/* SHAP Explainability & Evidence Modal */}
      <WhyThisAlertModal
        isOpen={isExplainabilityOpen}
        onClose={() => setIsExplainabilityOpen(false)}
        primaryRisk={forecast.primaryRisk}
        shapContributions={forecast.shapContributions}
      />

      {/* Engineering Footer */}
      <footer className="mt-auto px-4 py-2 bg-[#eae7de] border-t border-[#cfcbbf] text-stone-600 font-mono text-[10px] flex flex-wrap items-center justify-between gap-3">
        <div>
          <span>eRTMAC-NWIS v2.4 // SMART INDIA HACKATHON 2026 (SIH26121)</span>
          <span className="mx-2 text-stone-400">|</span>
          <span>OIL INDIA LIMITED DRILLING OPERATIONS DECISION SUPPORT PLATFORM</span>
        </div>
        <div>
          <span>DECISION SUPPORT ONLY — AUTOMATIC DRILLING COMMANDS DISABLED BY DESIGN PROTOCOL</span>
        </div>
      </footer>
    </div>
  );
}
