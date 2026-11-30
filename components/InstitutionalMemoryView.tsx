'use client';

import React, { useState } from 'react';
import { RAGQueryResult, queryInstitutionalMemory } from '../lib/ragEngine';
import { HISTORICAL_MITIGATION_EVIDENCE } from '../lib/syntheticData';
import { EngineerFeedbackRecord } from '../lib/types';

interface InstitutionalMemoryViewProps {
  onOpenFeedbackModal?: () => void;
}

export const InstitutionalMemoryView: React.FC<InstitutionalMemoryViewProps> = () => {
  const [queryInput, setQueryInput] = useState<string>('stuck pipe incidents in Kopili Shale / Formation B');
  const [activeResult, setActiveResult] = useState<RAGQueryResult>(queryInstitutionalMemory('stuck pipe incidents in Kopili Shale / Formation B'));
  const [feedbackList, setFeedbackList] = useState<EngineerFeedbackRecord[]>([
    {
      id: 'FB-001',
      alertId: 'ALT-2935-STUCK',
      wellId: 'OIL-ACTIVE-001',
      currentMD: 2935.0,
      predictedRisk: 'Stuck Pipe in Kopili (2950–2990m)',
      feedbackCategory: 'CONFIRMED',
      operationalNote: 'Corroborates rig floor observations: torque climbed 4.8 kNm and heavy fissile shale cavings appeared on shakers. Commenced wiper pass.',
      engineerBadgeId: 'OIL-ENG-4921 (Er. D. Bora)',
      submittedAt: new Date(Date.now() - 3600000).toISOString()
    }
  ]);
  const [quickFeedbackCategory, setQuickFeedbackCategory] = useState<'CONFIRMED' | 'USEFUL' | 'FALSE_ALARM' | 'NEEDS_REVIEW'>('CONFIRMED');
  const [quickFeedbackNote, setQuickFeedbackNote] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const samplePresets = [
    'stuck pipe incidents in Kopili Shale / Formation B',
    'mud loss within 100 m of a formation transition',
    'what happened in W017 at around 2970 m?',
    'which comparable wells had cementing or pack-off problems?'
  ];

  const handleExecuteSearch = (q: string) => {
    setQueryInput(q);
    const res = queryInstitutionalMemory(q);
    setActiveResult(res);
  };

  const handleSubmitFeedback = () => {
    if (!quickFeedbackNote) return;
    const newRecord: EngineerFeedbackRecord = {
      id: `FB-00${feedbackList.length + 1}`,
      alertId: 'ALT-CURRENT',
      wellId: 'OIL-ACTIVE-001',
      currentMD: 2935.0,
      predictedRisk: 'Stuck Pipe in Kopili',
      feedbackCategory: quickFeedbackCategory,
      operationalNote: quickFeedbackNote,
      engineerBadgeId: 'OIL-ENG-3108 (Active Console Engineer)',
      submittedAt: new Date().toISOString()
    };
    setFeedbackList([newRecord, ...feedbackList]);
    setQuickFeedbackNote('');
    setFeedbackSuccess(true);
    setTimeout(() => setFeedbackSuccess(false), 3000);
  };

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21] font-mono text-xs">
      {/* Header */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            I
          </span>
          <span className="font-bold text-stone-900 uppercase">
            INSTITUTIONAL MEMORY EXPLORER & HISTORICAL MITIGATION AUDITOR
          </span>
        </div>

        <div className="text-[11px] text-stone-600">
          INDEX: <strong className="text-stone-900">80 OIL OFFSET WELLS // 25,000 TELEMETRY INTERVALS</strong>
        </div>
      </div>

      <div className="p-3 space-y-4">
        {/* Section 1: Engineering Query Console */}
        <div className="border border-[#dad5c8] bg-white p-3">
          <div className="text-xs font-bold text-stone-900 mb-2 flex items-center justify-between">
            <span>ENGINEERING QUERY CONSOLE (RAG RETRIEVAL ACROSS ASSAM BASIN DRILLING ARCHIVES)</span>
            <span className="text-[10px] text-stone-500 font-normal">
              Direct technical extraction, no conversational filler
            </span>
          </div>

          {/* Search Bar Input */}
          <div className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExecuteSearch(queryInput)}
                placeholder="Query historical drilling events, well IDs, formation risks..."
                className="w-full px-3 py-2 bg-[#faf9f4] border border-[#cfcbbf] text-stone-900 font-mono text-xs outline-none focus:border-stone-900"
              />
            </div>
            <button
              onClick={() => handleExecuteSearch(queryInput)}
              className="px-4 py-2 bg-stone-900 text-white font-bold hover:bg-stone-800 text-xs"
            >
              EXECUTE QUERY
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-stone-600">
            <span className="text-stone-500 font-semibold">PRESET SIH QUERIES:</span>
            {samplePresets.map((preset) => (
              <button
                key={preset}
                onClick={() => handleExecuteSearch(preset)}
                className="px-2 py-0.5 bg-[#f4f2ea] hover:bg-[#eae6db] border border-[#cfcbbf] text-stone-800"
              >
                "{preset}"
              </button>
            ))}
          </div>

          {/* Structured RAG Response Box */}
          <div className="mt-4 p-3 bg-[#faf9f4] border border-[#dad5c8] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#dad5c8]">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-800 text-white text-[10px] font-bold">
                  VERIFIED INSTITUTIONAL ANSWER
                </span>
                <span className="text-[11px] text-stone-600">
                  Target Interval: <strong>{activeResult.depthInterval[0]}m – {activeResult.depthInterval[1]}m MD</strong>
                </span>
              </div>
              <div className="text-[11px] font-mono text-emerald-800 font-bold">
                Confidence: {activeResult.confidenceRating} ({activeResult.confidenceScorePct}%)
              </div>
            </div>

            {/* Direct Answer */}
            <p className="text-xs text-stone-800 font-sans leading-relaxed">
              {activeResult.directAnswer}
            </p>

            {/* Referenced Wells and Mitigations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {/* Referenced Wells */}
              <div className="p-2.5 bg-white border border-[#dad5c8]">
                <div className="text-[10px] font-bold text-stone-500 mb-1.5 uppercase">
                  PRIMARY REFERENCED HISTORICAL WELLS:
                </div>
                <div className="space-y-1.5">
                  {activeResult.referencedWells.map((w) => (
                    <div key={w.wellId} className="flex items-center justify-between text-[11px] p-1 bg-[#f9f8f4] border border-[#eae6dc]">
                      <span className="font-bold text-stone-900">{w.wellName}</span>
                      <span className="text-stone-600 font-semibold">{w.incidentType} @ {w.depthMD}m</span>
                      <span className="text-emerald-800 font-bold">{w.similarity}% Analogue</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Historical Mitigation & NPT Evidence */}
              <div className="p-2.5 bg-white border border-[#dad5c8]">
                <div className="text-[10px] font-bold text-stone-500 mb-1.5 uppercase">
                  HISTORICAL MITIGATION & NPT EVIDENCE:
                </div>
                <div className="text-[11px] text-stone-800 font-sans mb-1.5">
                  {activeResult.primaryMitigation}
                </div>
                <div className="flex items-center justify-between text-[10px] bg-[#f4f2ea] p-1.5 border border-[#dad5c8]">
                  <span>Success Rate: <strong className="text-emerald-800">{activeResult.historicalSuccessRate}%</strong></span>
                  <span>Median NPT: <strong className="text-stone-900">{activeResult.medianNPTHours} hrs</strong></span>
                </div>
              </div>
            </div>

            {/* Source Documents Excerpts */}
            <div className="border border-[#dad5c8] bg-white p-2 text-[11px]">
              <div className="text-[10px] font-bold text-stone-500 mb-1 uppercase">
                SOURCE DOCUMENT ARCHIVAL CITATIONS:
              </div>
              <div className="space-y-1.5">
                {activeResult.sourceDocuments.map((doc) => (
                  <div key={doc.docId} className="p-1.5 bg-[#f9f8f4] border border-[#eae6dc]">
                    <div className="flex justify-between font-bold text-[10px] text-stone-700 mb-0.5">
                      <span>{doc.docNumber} ({doc.docType}) — {doc.wellName}</span>
                      <span className="text-emerald-800">{doc.relevanceScore}% match</span>
                    </div>
                    <div className="text-stone-600 font-sans italic text-[11px]">
                      "{doc.excerpt}"
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-stone-500 font-sans">
              <strong>Institutional Advisory:</strong> {activeResult.institutionalNotes}
            </div>
          </div>
        </div>

        {/* Section 2: Historical Mitigation Comparison & NPT Impact Estimation */}
        <div className="border border-[#dad5c8] bg-white p-3">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#dad5c8]">
            <div>
              <span className="font-bold text-stone-900 text-xs">
                HISTORICAL MITIGATION OUTCOME COMPARISON (NON-PRESCRIPTIVE DECISION SUPPORT)
              </span>
              <div className="text-stone-500 text-[10px]">
                Phrased as empirical evidence: "Historical evidence indicates..." — human engineer decides operational action.
              </div>
            </div>
            <span className="px-2 py-0.5 bg-stone-200 text-stone-700 text-[10px] font-bold">
              42 HISTORICAL CASES ANALYZED
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#f0ede4] border-b border-[#dad5c8] text-stone-700 text-[10px]">
                  <th className="p-2 text-left">MITIGATION STRATEGY</th>
                  <th className="p-2 text-center">ANALOGOUS CASES</th>
                  <th className="p-2 text-center">SUCCESS RATE</th>
                  <th className="p-2 text-center">MEDIAN NPT</th>
                  <th className="p-2 text-center">HISTORICAL NPT RANGE</th>
                  <th className="p-2 text-left">PRIMARY APPLICABILITY CONTEXT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dad5c8]">
                {HISTORICAL_MITIGATION_EVIDENCE.map((mit, i) => (
                  <tr key={i} className="hover:bg-[#fbfaf6]">
                    <td className="p-2 font-bold text-stone-900">{mit.strategy}</td>
                    <td className="p-2 text-center font-mono font-semibold">{mit.caseCount} wells</td>
                    <td className="p-2 text-center font-mono font-bold text-emerald-800">{mit.successRatePct}%</td>
                    <td className="p-2 text-center font-mono font-bold text-stone-900">{mit.medianNPTHours} h</td>
                    <td className="p-2 text-center font-mono text-stone-600">{mit.nptInterquartileRange[0]} – {mit.nptInterquartileRange[1]} h</td>
                    <td className="p-2 text-stone-700 font-sans text-[11px]">{mit.primaryContext}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Engineer Feedback Loop & Calibration Log */}
        <div className="border border-[#dad5c8] bg-white p-3">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#dad5c8]">
            <span className="font-bold text-stone-900 text-xs">
              ENGINEER FEEDBACK LOOP (CONTINUOUS MODEL CALIBRATION & AUDIT AUDIENCE)
            </span>
            <span className="text-[10px] text-stone-500">
              Stores human engineer verification to calibrate future alert thresholds
            </span>
          </div>

          {/* Quick Submit Form */}
          <div className="p-3 bg-[#faf9f4] border border-[#dad5c8] mb-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="block text-[10px] font-bold text-stone-500 mb-1">ALERT EVALUATION CATEGORY</label>
                <select
                  value={quickFeedbackCategory}
                  onChange={(e: any) => setQuickFeedbackCategory(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-[#cfcbbf] text-stone-900 text-xs font-mono outline-none"
                >
                  <option value="CONFIRMED">CONFIRMED (Evidence Validated)</option>
                  <option value="USEFUL">USEFUL (Actionable Context)</option>
                  <option value="FALSE_ALARM">FALSE ALARM (Non-Issue)</option>
                  <option value="NEEDS_REVIEW">NEEDS REVIEW (Ambiguous)</option>
                </select>
              </div>

              <div className="md:col-span-7">
                <label className="block text-[10px] font-bold text-stone-500 mb-1">OPERATIONAL OBSERVATION / REMARKS</label>
                <input
                  type="text"
                  placeholder="Enter driller/engineer note regarding bit behavior, cavings, or actions taken..."
                  value={quickFeedbackNote}
                  onChange={(e) => setQuickFeedbackNote(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-[#cfcbbf] text-stone-900 text-xs font-sans outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  onClick={handleSubmitFeedback}
                  className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs"
                >
                  LOG FEEDBACK
                </button>
              </div>
            </div>

            {feedbackSuccess && (
              <div className="mt-2 text-emerald-800 text-xs font-sans font-semibold">
                ✓ Feedback successfully logged to eRTMAC calibration ledger.
              </div>
            )}
          </div>

          {/* Past Feedback Log Table */}
          <div className="max-h-40 overflow-y-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead className="bg-[#f0ede4] text-stone-600 border-b border-[#dad5c8]">
                <tr>
                  <th className="p-1.5 text-left">LOG ID</th>
                  <th className="p-1.5 text-left">CATEGORY</th>
                  <th className="p-1.5 text-left">DEPTH</th>
                  <th className="p-1.5 text-left">ENGINEER REMARKS</th>
                  <th className="p-1.5 text-left">BADGE ID</th>
                  <th className="p-1.5 text-right">TIMESTAMP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dad5c8]">
                {feedbackList.map((fb) => (
                  <tr key={fb.id} className="hover:bg-[#fbfaf6]">
                    <td className="p-1.5 font-bold text-stone-800">{fb.id}</td>
                    <td className="p-1.5">
                      <span className={`px-1.5 py-0.2 text-[9px] font-bold ${
                        fb.feedbackCategory === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                        (fb.feedbackCategory === 'USEFUL' ? 'bg-blue-100 text-blue-900 border border-blue-300' : 'bg-stone-200 text-stone-700')
                      }`}>
                        {fb.feedbackCategory}
                      </span>
                    </td>
                    <td className="p-1.5 font-bold">{fb.currentMD}m</td>
                    <td className="p-1.5 text-stone-700 font-sans">{fb.operationalNote}</td>
                    <td className="p-1.5 text-stone-500">{fb.engineerBadgeId}</td>
                    <td className="p-1.5 text-right text-stone-400 font-mono text-[10px]">
                      {new Date(fb.submittedAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
