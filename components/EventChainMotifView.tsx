'use client';

import React, { useState } from 'react';
import { ActiveWellTelemetry, EventChainStage, IncidentMotif } from '../lib/types';
import { INCIDENT_MOTIFS } from '../lib/syntheticData';

interface EventChainMotifViewProps {
  telemetry: ActiveWellTelemetry;
  eventChain: EventChainStage[];
}

export const EventChainMotifView: React.FC<EventChainMotifViewProps> = ({ telemetry, eventChain }) => {
  const [selectedMotifId, setSelectedMotifId] = useState<string>('MOTIF-A');
  const selectedMotif = INCIDENT_MOTIFS.find(m => m.id === selectedMotifId) || INCIDENT_MOTIFS[0];

  // Dynamic motif match score based on current telemetry state
  let dynamicMotifAScore = 42;
  if (telemetry.md >= 2915 && telemetry.md < 2935) {
    dynamicMotifAScore = 78;
  } else if (telemetry.md >= 2935) {
    dynamicMotifAScore = 94;
  }

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21] font-mono text-xs">
      {/* Header Bar */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            E
          </span>
          <span className="font-bold text-stone-900 uppercase">
            EVENT-CHAIN PREDICTION & INCIDENT MOTIF RECOGNITION
          </span>
        </div>

        <div className="text-[11px] text-stone-600">
          SURVEILLANCE MODE: <strong className="text-stone-900">CONTINUOUS TELEMETRY MOTIF CORRELATOR</strong>
        </div>
      </div>

      <div className="p-3 space-y-4">
        {/* Section 1: Event-Chain Prediction Operational Trace */}
        <div className="border border-[#dad5c8] bg-white">
          <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex items-center justify-between font-bold text-stone-900">
            <span>OPERATIONAL EVENT-CHAIN STATE MACHINE (PROGRESSION TOWARD PACK-OFF / STUCK PIPE)</span>
            <span className="text-[10px] text-stone-500 font-normal">
              Linear causal sequence calibrated from historical borehole failure logs
            </span>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2 relative">
              {eventChain.map((stage, idx) => {
                let badgeColor = 'bg-stone-200 text-stone-600 border-stone-300';
                let cardBorder = 'border-stone-300 bg-[#faf8f4]';
                let icon = '○';

                if (stage.status === 'OBSERVED') {
                  badgeColor = 'bg-emerald-700 text-white border-emerald-900';
                  cardBorder = 'border-emerald-700 bg-[#f0f7f3]';
                  icon = '✓';
                } else if (stage.status === 'DEVELOPING') {
                  badgeColor = 'bg-ochre-600 text-white border-ochre-800';
                  cardBorder = 'border-ochre-500 bg-[#fff9ee]';
                  icon = '⟳';
                } else if (stage.status === 'PREDICTED') {
                  badgeColor = 'bg-rust-700 text-white border-rust-900';
                  cardBorder = 'border-rust-400 bg-[#fdf2ef]';
                  icon = '⚠';
                }

                return (
                  <div key={stage.id} className={`p-2.5 border flex flex-col justify-between ${cardBorder}`}>
                    <div>
                      {/* Stage Order & Status Indicator */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-stone-500">STAGE 0{idx + 1}</span>
                        <span className={`px-1.5 py-0.2 text-[9px] font-bold uppercase border ${badgeColor}`}>
                          {icon} {stage.status}
                        </span>
                      </div>

                      {/* Stage Title */}
                      <div className="font-bold text-stone-900 text-xs mb-2 leading-tight">
                        {stage.stageName}
                      </div>

                      {/* Evidence / Telemetry */}
                      <div className="text-[10px] text-stone-600 font-sans leading-snug">
                        {stage.telemetryEvidence}
                      </div>
                    </div>

                    {/* Depth Milestone */}
                    <div className="mt-3 pt-1.5 border-t border-stone-200/80 text-[10px] text-stone-500 flex justify-between items-center">
                      <span>DEPTH:</span>
                      <strong className="text-stone-800">
                        {stage.observedDepthMD ? `${stage.observedDepthMD}m MD` : '2950–2990m'}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Incident Motif Discovery & Telemetry Signature Match */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Motif Selector & Parameter Triggers */}
          <div className="lg:col-span-5 border border-[#dad5c8] bg-white flex flex-col justify-between">
            <div>
              <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] font-bold text-stone-900">
                HISTORICAL PRE-INCIDENT MOTIF CATALOGUE
              </div>

              <div className="p-3 space-y-2">
                {INCIDENT_MOTIFS.map((motif) => {
                  const matchScore = motif.id === 'MOTIF-A' ? dynamicMotifAScore : motif.activeMatchPct;
                  const isSelected = selectedMotifId === motif.id;

                  return (
                    <div
                      key={motif.id}
                      onClick={() => setSelectedMotifId(motif.id)}
                      className={`p-2.5 border cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-stone-900 bg-[#f7f4ea]'
                          : 'border-[#dedad0] bg-[#faf8f2] hover:bg-[#f2efe6]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-stone-900 text-xs">{motif.title}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold border ${
                          matchScore >= 80 ? 'bg-rust-700 text-white border-rust-900' :
                          (matchScore >= 40 ? 'bg-ochre-600 text-white border-ochre-800' : 'bg-stone-200 text-stone-700 border-stone-400')
                        }`}>
                          {matchScore}% MATCH
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-600 font-sans mb-2">
                        {motif.description}
                      </div>

                      {/* Parameter Trend Signature Badges */}
                      <div className="flex flex-wrap gap-1 text-[9px]">
                        <span className="px-1.5 py-0.5 bg-stone-200 text-stone-800 border border-stone-300">
                          TORQUE: {motif.signatures.torque}
                        </span>
                        <span className="px-1.5 py-0.5 bg-stone-200 text-stone-800 border border-stone-300">
                          ROP: {motif.signatures.rop}
                        </span>
                        <span className="px-1.5 py-0.5 bg-stone-200 text-stone-800 border border-stone-300">
                          SPP: {motif.signatures.spp}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-2.5 bg-[#f0ede4] border-t border-[#dad5c8] text-[10px] text-stone-500">
              * Pre-incident signatures derived from unsupervised clustering of 25,000+ telemetry rows.
            </div>
          </div>

          {/* Right: Selected Motif Deep Analysis & Sensor Correlation Curves */}
          <div className="lg:col-span-7 border border-[#dad5c8] bg-white p-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#eae6dc]">
                <div>
                  <div className="font-bold text-stone-900 text-sm">{selectedMotif.title}</div>
                  <div className="text-stone-500 text-[11px]">Associated Failure Mode: <strong className="text-rust-700">{selectedMotif.associatedRisk}</strong></div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-stone-500">ACTIVE TELEMETRY FIT</div>
                  <div className="text-lg font-bold text-rust-700">
                    {selectedMotifId === 'MOTIF-A' ? dynamicMotifAScore : selectedMotif.activeMatchPct}%
                  </div>
                </div>
              </div>

              {/* Sensor Behavior Visual Representation */}
              <div className="p-3 bg-[#faf9f4] border border-[#eae6dc] mb-3 space-y-3">
                <div className="text-xs font-bold text-stone-800">
                  REAL-TIME TELEMETRY ALIGNMENT WITH {selectedMotif.id}
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {/* Torque */}
                  <div className="p-2 bg-white border border-[#dad5c8]">
                    <div className="text-[10px] text-stone-500 mb-1">TORQUE SIGNATURE</div>
                    <div className="text-base font-bold text-rust-700">
                      {telemetry.torque.toFixed(1)} kNm
                    </div>
                    <div className="text-[10px] text-rust-600 font-semibold mt-1">
                      ▲ Upward Convex Climb (+48%)
                    </div>
                  </div>

                  {/* ROP */}
                  <div className="p-2 bg-white border border-[#dad5c8]">
                    <div className="text-[10px] text-stone-500 mb-1">ROP SIGNATURE</div>
                    <div className="text-base font-bold text-ochre-700">
                      {telemetry.rop.toFixed(1)} m/h
                    </div>
                    <div className="text-[10px] text-ochre-700 font-semibold mt-1">
                      ▼ Progressive Decay (-41%)
                    </div>
                  </div>

                  {/* SPP */}
                  <div className="p-2 bg-white border border-[#dad5c8]">
                    <div className="text-[10px] text-stone-500 mb-1">SPP HYDRAULIC</div>
                    <div className="text-base font-bold text-rust-700">
                      {telemetry.spp} psi
                    </div>
                    <div className="text-[10px] text-rust-600 font-semibold mt-1">
                      ▲ Pressure Creep (+180 psi)
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-stone-700 font-sans leading-snug">
                  <strong>Diagnostic Rationale:</strong> As the PDC bit penetrates the fissile Kopili shale at 2915m, reactive clay swelling generates micro-cavings that accumulate in the narrow annular clearance around the 8-1/2" stabilizer blades. This physical restriction directly drives up torque and standpipe pressure while dampening penetration rate.
                </div>
              </div>

              {/* Historical Prevalence Details */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-[#f4f2ea] p-2.5 border border-[#dad5c8]">
                <div>
                  <div className="text-stone-500 text-[10px]">HISTORICAL PREVALENCE IN ASSAM BASIN</div>
                  <div className="text-stone-800 font-bold mt-0.5">{selectedMotif.historicalPrevalenceInBasin}</div>
                </div>
                <div>
                  <div className="text-stone-500 text-[10px]">AVERAGE WARNING LEAD WINDOW</div>
                  <div className="text-stone-800 font-bold mt-0.5">{selectedMotif.leadDistanceWindowM}</div>
                </div>
              </div>
            </div>

            <div className="mt-3 p-2 bg-[#eef3f0] border border-emerald-300 text-emerald-900 text-[11px] font-sans">
              <strong>Ahead-of-Bit Recommended Action:</strong> Prior to reaching 2950m MD, initiate continuous high-viscosity sweeps and perform wiper pass to confirm hole clearance.
            </div>
          </div>
        </div>

        {/* Section 3: Continuous Drilling Risk Depth Timeline */}
        <div className="border border-[#dad5c8] bg-white p-3">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#dad5c8]">
            <span className="font-bold text-stone-900">CONTINUOUS WELL STRIP RISK TIMELINE (DEPTH ENVELOPE: 2400m TO 3500m MD)</span>
            <span className="text-[10px] text-stone-500">Historical incidents mapped against ahead-of-bit forecast</span>
          </div>

          <div className="relative h-16 bg-[#f4f2ea] border border-[#cfcbbf] flex items-center px-4 overflow-hidden">
            {/* 2450m Upper Barail Start */}
            <div className="absolute left-[5%] top-0 bottom-0 border-l border-stone-400 pl-1 text-[9px] text-stone-500">
              Barail Top 2450m
            </div>

            {/* 2915m Kopili Transition */}
            <div className="absolute left-[45%] top-0 bottom-0 border-l-2 border-amber-600 bg-amber-100/40 w-12 pl-1 text-[9px] text-amber-900 font-bold">
              Kopili 2915m
            </div>

            {/* Active Bit Position Marker */}
            <div 
              className="absolute top-0 bottom-0 border-l-2 border-stone-900 z-20 flex flex-col justify-between"
              style={{ left: `${Math.min(95, Math.max(10, ((telemetry.md - 2400) / 1100) * 100))}%` }}
            >
              <span className="bg-stone-900 text-white px-1 text-[8px] font-bold">BIT: {telemetry.md.toFixed(0)}m</span>
              <span className="bg-stone-900 text-white px-1 text-[8px] font-bold">▼</span>
            </div>

            {/* Stuck Pipe Risk Zone 2950 - 2990m */}
            <div className="absolute left-[49%] w-[8%] top-2 bottom-2 bg-rust-200 border border-rust-500 flex items-center justify-center text-[9px] font-bold text-rust-900">
              STUCK PIPE ZONE
            </div>

            {/* Disang Transition 3420m */}
            <div className="absolute left-[88%] top-0 bottom-0 border-l border-stone-500 pl-1 text-[9px] text-stone-500">
              Disang 3420m
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
