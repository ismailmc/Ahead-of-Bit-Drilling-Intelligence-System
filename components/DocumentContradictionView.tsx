'use client';

import React, { useState } from 'react';
import { IngestedDocument, DocumentContradiction } from '../lib/types';
import { INGESTED_DOCUMENTS, DOCUMENT_CONTRADICTIONS } from '../lib/syntheticData';

export const DocumentContradictionView: React.FC = () => {
  const [documents, setDocuments] = useState<IngestedDocument[]>(INGESTED_DOCUMENTS);
  const [contradictions, setContradictions] = useState<DocumentContradiction[]>(DOCUMENT_CONTRADICTIONS);
  const [selectedContradictionId, setSelectedContradictionId] = useState<string>('CONTRAD-001');
  const [selectedDocId, setSelectedDocId] = useState<string>('DOC-W017-DDR-043');
  const [resolutionComment, setResolutionComment] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const activeContradiction = contradictions.find(c => c.id === selectedContradictionId) || contradictions[0];
  const activeDoc = documents.find(d => d.id === selectedDocId) || documents[0];

  // Handle engineer resolution of contradiction
  const handleResolve = (resolutionType: DocumentContradiction['status']) => {
    setContradictions(prev => prev.map(c => {
      if (c.id === selectedContradictionId) {
        return {
          ...c,
          status: resolutionType,
          resolutionComment: resolutionComment || (resolutionType === 'RESOLVED_SOURCE_A' ? 'Accepted Source A (DDR real-time rig telemetry log) as primary depth ground truth.' : 'Accepted Source B (WCR summary compilation).'),
          resolvedAt: new Date().toISOString(),
          resolvedBy: 'Er. R. Sharma (Senior Drilling Specialist, eRTMAC-OIL)'
        };
      }
      return c;
    }));
  };

  const handleSimulateUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 4000);
    }, 1200);
  };

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21] font-mono text-xs">
      {/* Header */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            D
          </span>
          <span className="font-bold text-stone-900 uppercase">
            DOCUMENT INTELLIGENCE & HISTORICAL REPORT CONTRADICTION DETECTOR
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-stone-500">PIPELINE:</span>
          <span className="text-emerald-800 font-bold">
            OCR → NLP ENTITY EXTRACTION → VECTOR EMBEDDING → AUDIT RECONCILER
          </span>
        </div>
      </div>

      <div className="p-3 space-y-4">
        {/* Top Innovation Banner */}
        <div className="p-3 bg-[#f2efe6] border border-[#d3cebe] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-bold text-stone-900 text-xs uppercase block mb-1">
              REPORT CONTRADICTION DETECTOR // OIL INDUSTRY GROUND TRUTH AUDITING:
            </span>
            <p className="text-[11px] text-stone-700 font-sans leading-snug">
              Drilling reports written at the rig floor (DDR shift logs) often conflict with post-well retrospective summaries (WCR).
              Instead of blindly merging or hallucinating data, NWIS-X identifies conflicts, degrades alert confidence until reviewed,
              and provides an engineering review console for explicit ground-truth arbitration.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 bg-amber-100 text-amber-900 border border-amber-400 font-bold text-xs">
              {contradictions.filter(c => c.status === 'PENDING_REVIEW').length} PENDING CONFLICTS
            </span>
          </div>
        </div>

        {/* Section 1: Contradiction Engineering Review Interface */}
        <div className="border border-[#dad5c8] bg-white">
          <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between font-bold text-stone-900">
            <span>ACTIVE SOURCE CONFLICT ARBITRATION PANEL</span>
            <div className="flex gap-2">
              {contradictions.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedContradictionId(c.id)}
                  className={`px-2 py-0.5 text-xs ${
                    selectedContradictionId === c.id
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-[#f4f2ea] text-stone-700 hover:bg-[#eae6db]'
                  }`}
                >
                  {c.id}: {c.field.split(' ')[0]} ({c.status === 'PENDING_REVIEW' ? 'PENDING' : 'RESOLVED'})
                </button>
              ))}
            </div>
          </div>

          <div className="p-3">
            {/* Conflict Summary Header */}
            <div className="p-2.5 bg-[#fdf8f4] border border-amber-300 mb-3 text-xs">
              <div className="flex items-center justify-between font-bold mb-1">
                <span className="text-stone-900">{activeContradiction.field} ({activeContradiction.wellName})</span>
                <span className={`px-2 py-0.5 text-[10px] ${
                  activeContradiction.status === 'PENDING_REVIEW'
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-700 text-white'
                }`}>
                  STATUS: {activeContradiction.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-[11px] text-stone-700 font-sans">
                {activeContradiction.varianceDescription}
              </div>
            </div>

            {/* Side-by-Side Dual Source Comparison Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              {/* Source A */}
              <div className="p-3 bg-[#faf9f4] border-2 border-stone-700">
                <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#dad5c8]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-stone-900 text-white text-[7px] flex items-center justify-center font-bold">A</span>
                    <span className="font-bold text-stone-900">{activeContradiction.sourceA.docNumber} ({activeContradiction.sourceA.docType})</span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-sans">Real-time Shift Log</span>
                </div>

                <div className="space-y-1.5 text-xs mb-3">
                  <div>
                    <span className="text-stone-500 text-[10px]">RECORDED VALUE:</span>
                    <div className="font-bold text-stone-900 text-sm">{activeContradiction.sourceA.recordedValue}</div>
                  </div>
                  <div>
                    <span className="text-stone-500 text-[10px]">REPORTING OFFICER:</span>
                    <div className="text-stone-700 text-[11px]">{activeContradiction.sourceA.authorOrRigOfficer}</div>
                  </div>
                </div>

                <div className="p-2 bg-white border border-[#dad5c8] text-[11px] text-stone-800 font-sans italic leading-relaxed">
                  "{activeContradiction.sourceA.excerpt}"
                </div>

                <button
                  disabled={activeContradiction.status !== 'PENDING_REVIEW'}
                  onClick={() => handleResolve('RESOLVED_SOURCE_A')}
                  className="mt-3 w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold disabled:opacity-40"
                >
                  ACCEPT SOURCE A AS GROUND TRUTH
                </button>
              </div>

              {/* Source B */}
              <div className="p-3 bg-[#faf9f4] border-2 border-stone-400">
                <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#dad5c8]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-stone-600 text-white text-[7px] flex items-center justify-center font-bold">B</span>
                    <span className="font-bold text-stone-900">{activeContradiction.sourceB.docNumber} ({activeContradiction.sourceB.docType})</span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-sans">Retrospective Compilation</span>
                </div>

                <div className="space-y-1.5 text-xs mb-3">
                  <div>
                    <span className="text-stone-500 text-[10px]">RECORDED VALUE:</span>
                    <div className="font-bold text-stone-900 text-sm">{activeContradiction.sourceB.recordedValue}</div>
                  </div>
                  <div>
                    <span className="text-stone-500 text-[10px]">REPORTING OFFICER:</span>
                    <div className="text-stone-700 text-[11px]">{activeContradiction.sourceB.authorOrRigOfficer}</div>
                  </div>
                </div>

                <div className="p-2 bg-white border border-[#dad5c8] text-[11px] text-stone-800 font-sans italic leading-relaxed">
                  "{activeContradiction.sourceB.excerpt}"
                </div>

                <button
                  disabled={activeContradiction.status !== 'PENDING_REVIEW'}
                  onClick={() => handleResolve('RESOLVED_SOURCE_B')}
                  className="mt-3 w-full py-1.5 bg-stone-700 hover:bg-stone-600 text-white text-xs font-bold disabled:opacity-40"
                >
                  ACCEPT SOURCE B AS GROUND TRUTH
                </button>
              </div>
            </div>

            {/* Engineering Justification & Audit Trail */}
            <div className="p-2.5 bg-[#f0ede4] border border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[280px]">
                <div className="text-[10px] text-stone-600 font-bold mb-1">
                  ENGINEERING ARBITRATION JUSTIFICATION NOTE:
                </div>
                <input
                  type="text"
                  placeholder="Enter rationalization (e.g. Telemetry mud log corroborates DDR 2974m bit depth)..."
                  value={resolutionComment}
                  onChange={(e) => setResolutionComment(e.target.value)}
                  className="w-full px-2 py-1 bg-white border border-[#cfcbbf] text-xs font-sans text-stone-900 outline-none"
                />
              </div>

              {activeContradiction.status !== 'PENDING_REVIEW' && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-900 text-[10px] font-sans">
                  <strong>RESOLVED:</strong> {activeContradiction.resolutionComment}
                  <div className="text-stone-500 text-[9px] mt-0.5 font-mono">By: {activeContradiction.resolvedBy}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Ingestion & OCR Repository */}
        <div className="border border-[#dad5c8] bg-white">
          <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3 font-bold text-stone-900">
            <span>HISTORICAL REPORT INGESTION ARCHIVE (WCR / DDR / MUD LOGS)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSimulateUpload}
                disabled={isUploading}
                className="px-2.5 py-1 bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold"
              >
                {isUploading ? 'PROCESSING OCR / NLP...' : '+ INGEST NEW DRILLING PDF / WCR'}
              </button>
            </div>
          </div>

          {uploadSuccess && (
            <div className="p-2 bg-emerald-100 border-b border-emerald-300 text-emerald-900 text-xs font-sans">
              ✓ Ingestion Complete: Extracted 3 depth horizons, 2 equipment entities, and verified OCR confidence (97.4%). Indexed into institutional memory vector store.
            </div>
          )}

          <div className="p-3 grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Left list of ingested reports */}
            <div className="md:col-span-4 border border-[#dad5c8] divide-y divide-[#dad5c8]">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`p-2 cursor-pointer transition-colors ${
                    selectedDocId === doc.id ? 'bg-[#f7f4ea]' : 'hover:bg-[#faf8f2]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-stone-900">{doc.docNumber} ({doc.docType})</span>
                    <span className="text-emerald-700 text-[10px]">{(doc.ocrConfidence * 100).toFixed(0)}% OCR</span>
                  </div>
                  <div className="text-[11px] text-stone-600 truncate">{doc.wellName}</div>
                  <div className="text-[10px] text-stone-500 font-sans mt-0.5">
                    Depths: {doc.depthStartMD}m – {doc.depthEndMD}m MD
                  </div>
                </div>
              ))}
            </div>

            {/* Right doc viewer with NLP extraction */}
            <div className="md:col-span-8 border border-[#dad5c8] p-3 bg-[#faf9f4]">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#dad5c8]">
                <div className="font-bold text-stone-900 text-xs">{activeDoc.title}</div>
                <div className="text-[10px] text-stone-500">Date: {activeDoc.date}</div>
              </div>

              {/* Extracted NLP Entities Badges */}
              <div className="mb-3 space-y-1 text-[11px]">
                <div className="text-[10px] font-bold text-stone-500">EXTRACTED DRILLING ENTITIES:</div>
                <div className="flex flex-wrap gap-1">
                  {activeDoc.extractedEntities.incidents.map(inc => (
                    <span key={inc} className="px-1.5 py-0.5 bg-rust-100 text-rust-800 border border-rust-300 font-bold text-[10px]">
                      {inc}
                    </span>
                  ))}
                  {activeDoc.extractedEntities.depths.map(d => (
                    <span key={d} className="px-1.5 py-0.5 bg-stone-200 text-stone-800 border border-stone-300 text-[10px]">
                      {d}m MD
                    </span>
                  ))}
                  {activeDoc.extractedEntities.equipment.map(eq => (
                    <span key={eq} className="px-1.5 py-0.5 bg-blue-100 text-blue-900 border border-blue-300 text-[10px]">
                      {eq}
                    </span>
                  ))}
                  {activeDoc.extractedEntities.actionsTaken.map(act => (
                    <span key={act} className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px]">
                      {act}
                    </span>
                  ))}
                </div>
              </div>

              {/* Raw document text view */}
              <div className="text-[10px] font-bold text-stone-500 mb-1">OCR EXTRACTED REPORT TEXT:</div>
              <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-stone-800 bg-white p-3 border border-[#dad5c8] max-h-48 overflow-y-auto">
                {activeDoc.rawText}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
