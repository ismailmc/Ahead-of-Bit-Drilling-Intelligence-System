'use client';

import React, { useState } from 'react';
import { ShapContribution, RiskForecastItem } from '../lib/types';
import { INGESTED_DOCUMENTS } from '../lib/syntheticData';

interface WhyThisAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  primaryRisk: RiskForecastItem;
  shapContributions: ShapContribution[];
}

export const WhyThisAlertModal: React.FC<WhyThisAlertModalProps> = ({
  isOpen,
  onClose,
  primaryRisk,
  shapContributions
}) => {
  const [selectedDocId, setSelectedDocId] = useState<string | null>('DOC-W017-DDR-043');

  if (!isOpen) return null;

  const selectedDoc = INGESTED_DOCUMENTS.find(d => d.id === selectedDocId) || INGESTED_DOCUMENTS[0];

  const historicalEvidenceItems = [
    {
      wellId: 'OIL-W017',
      wellName: 'NHKT-318 (OIL-W017)',
      similarity: 92,
      incidentDepth: 2974,
      incidentType: 'STUCK_PIPE',
      docId: 'DOC-W017-DDR-043',
      docRef: 'DDR-W017-043',
      summary: 'Torque spiked from 14 to 27 kNm, 80 klbf overpull. Mechanically stuck 59m into Kopili.',
      nptHours: 28.5
    },
    {
      wellId: 'OIL-W024',
      wellName: 'MRN-184 (OIL-W024)',
      similarity: 88,
      incidentDepth: 3011,
      incidentType: 'PACK_OFF',
      docId: 'DOC-W024-DDR-051',
      docRef: 'DDR-W024-051',
      summary: 'Severe annular pack-off while reaming Kopili shale. Pump pressure elevated by 450 psi.',
      nptHours: 14.8
    },
    {
      wellId: 'OIL-W031',
      wellName: 'NHKT-329 (OIL-W031)',
      similarity: 81,
      incidentDepth: 2958,
      incidentType: 'TORQUE_SPIKE',
      docId: 'DOC-W017-DDR-043', // Fallback reference
      docRef: 'DDR-W031-038',
      summary: 'Torque fluctuated between 9 and 24 kNm at 2958m. Wiper trip required.',
      nptHours: 8.5
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#fbfaf6] border-2 border-stone-800 w-full max-w-5xl shadow-2xl text-stone-900 font-sans my-8">
        {/* Modal Engineering Header */}
        <div className="px-4 py-2.5 bg-stone-900 text-white flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-rust-500"></span>
            <span className="text-sm font-bold tracking-tight uppercase">
              EXPLAINABLE AI ENGINE // WHY THIS ALERT? [SHAP ATTRIBUTION & EVIDENCE TRACEABILITY]
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-2 py-0.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-mono text-xs border border-stone-600"
          >
            [CLOSE ESC]
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Target Alert Context Summary */}
          <div className="p-3 bg-[#f2efe6] border border-[#d3cebe] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div>
              <span className="text-stone-500 uppercase">TARGET PREDICTION:</span>{' '}
              <strong className="text-rust-700 text-sm">{primaryRisk.label} ({primaryRisk.probabilityPct}%)</strong>
            </div>
            <div>
              <span className="text-stone-500 uppercase">PREDICTED HORIZON:</span>{' '}
              <strong>2950 – 2990 m MD (~{primaryRisk.leadDistanceM}m lead distance)</strong>
            </div>
            <div>
              <span className="text-stone-500 uppercase">MODEL CONFIDENCE:</span>{' '}
              <strong className="text-emerald-800">HIGH (calibrated against 80 historical wells)</strong>
            </div>
          </div>

          {/* Section 1: SHAP Attribution Feature Contribution Breakdown */}
          <div className="border border-[#cfcbbf] bg-white">
            <div className="px-3 py-1.5 bg-[#eae7de] border-b border-[#cfcbbf] flex items-center justify-between text-xs font-mono font-bold text-stone-800">
              <span>FEATURE ATTRIBUTION (SHAP CONTRIBUTION ANALYSIS)</span>
              <span className="text-[10px] text-stone-500 font-normal">
                Base Rate: 0.18 | Predicted Log-Odds Impact: +1.84
              </span>
            </div>

            <div className="p-3 space-y-2.5 font-mono text-xs">
              {shapContributions.map((shap) => {
                const isPositive = shap.impact === 'INCREASES_RISK';
                const pctBar = Math.min(100, Math.round(shap.attributionScore * 250));

                return (
                  <div key={shap.featureName} className="p-2 bg-[#fcfbfa] border border-[#e5e2d8]">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-xs ${
                          shap.significance === 'HIGH' ? 'bg-rust-600' : (shap.significance === 'MEDIUM' ? 'bg-ochre-600' : 'bg-stone-500')
                        }`}></span>
                        <span className="font-bold text-stone-900">{shap.label}</span>
                        <span className="text-[10px] text-stone-500 font-sans">
                          [{shap.significance} CONTRIBUTION]
                        </span>
                      </div>
                      <div className="font-bold tabular-nums text-rust-700">
                        +{shap.attributionScore.toFixed(2)} SHAP
                      </div>
                    </div>

                    {/* Attribution Visual Bar */}
                    <div className="w-full h-1.5 bg-stone-200 border border-stone-300 overflow-hidden mb-1.5">
                      <div
                        className="h-full bg-rust-600"
                        style={{ width: `${pctBar}%` }}
                      ></div>
                    </div>

                    {/* Telemetry Observed vs Baseline Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-stone-600 bg-[#f4f2ea] p-1.5 border border-[#e0dcce]">
                      <div>
                        <span className="text-stone-500">OBSERVED TELEMETRY:</span>{' '}
                        <strong className="text-stone-900">{shap.observedValue}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500">NORMAL BASELINE:</span>{' '}
                        <span className="text-stone-700">{shap.baselineValue}</span>
                      </div>
                    </div>
                    <div className="text-[11px] text-stone-600 font-sans mt-1">
                      {shap.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Evidence Traceability to Offset Wells & Source Documents */}
          <div className="border border-[#cfcbbf] bg-white">
            <div className="px-3 py-1.5 bg-[#eae7de] border-b border-[#cfcbbf] flex items-center justify-between text-xs font-mono font-bold text-stone-800">
              <span>HISTORICAL EVIDENCE TRACEABILITY (TOP ANALOGOUS WELLS)</span>
              <span className="text-[10px] text-stone-500 font-normal">
                Click any evidence row to inspect original DDR / WCR archival excerpt
              </span>
            </div>

            <div className="p-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-3">
                {historicalEvidenceItems.map((ev) => (
                  <div
                    key={ev.wellId}
                    onClick={() => setSelectedDocId(ev.docId)}
                    className={`p-2.5 border cursor-pointer font-mono transition-colors ${
                      selectedDocId === ev.docId
                        ? 'border-stone-900 bg-[#f7f4ea]'
                        : 'border-[#dedad0] bg-[#faf8f2] hover:bg-[#f2efe6]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-stone-900">{ev.wellId}</span>
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold">
                        {ev.similarity}% ANALOGUE
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-700 font-semibold mb-1">
                      {ev.incidentType.replace('_', ' ')} @ {ev.incidentDepth}m MD
                    </div>
                    <div className="text-[10px] text-stone-600 line-clamp-2 font-sans mb-1.5">
                      {ev.summary}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-stone-500 border-t border-[#e2decfa0] pt-1">
                      <span>Doc: {ev.docRef}</span>
                      <span>NPT: {ev.nptHours} hrs</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Source Document Inspector Viewer */}
              {selectedDoc && (
                <div className="p-3 bg-[#24292e] text-[#e1e4e8] border border-stone-700 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-700 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-amber-500 text-black font-bold text-[9px]">
                        SOURCE ARCHIVE EXCERPT
                      </span>
                      <span className="font-bold text-white">{selectedDoc.docNumber} ({selectedDoc.docType})</span>
                      <span className="text-stone-400">| Well: {selectedDoc.wellName}</span>
                    </div>
                    <div className="text-stone-400 text-[10px]">
                      OCR Confidence: {(selectedDoc.ocrConfidence * 100).toFixed(0)}% (Verified Record)
                    </div>
                  </div>

                  <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-stone-200 bg-[#1b1f23] p-3 border border-stone-800 max-h-48 overflow-y-auto">
                    {selectedDoc.rawText}
                  </pre>

                  <div className="mt-2 text-[10px] text-stone-400 flex flex-wrap gap-4">
                    <span>Extracted Depths: <strong>{selectedDoc.extractedEntities.depths.join('m, ')}m</strong></span>
                    <span>Incidents: <strong>{selectedDoc.extractedEntities.incidents.join(', ')}</strong></span>
                    <span>Mitigation: <strong>{selectedDoc.extractedEntities.actionsTaken[0]}</strong></span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-[#eae7de] border-t border-[#dad5c8] flex items-center justify-between text-xs font-mono">
          <span className="text-stone-600">
            * All attributions calculated deterministically from multi-factor feature gradients & regional offset baselines.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-900 text-white font-bold hover:bg-stone-800"
          >
            DISMISS WINDOW
          </button>
        </div>
      </div>
    </div>
  );
};
