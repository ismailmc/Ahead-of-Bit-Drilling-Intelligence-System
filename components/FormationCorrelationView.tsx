'use client';

import React, { useState } from 'react';
import { ActiveWellTelemetry } from '../lib/types';
import { STANDARD_FORMATIONS, HISTORICAL_WELLS } from '../lib/syntheticData';

interface FormationCorrelationViewProps {
  telemetry: ActiveWellTelemetry;
}

export const FormationCorrelationView: React.FC<FormationCorrelationViewProps> = ({ telemetry }) => {
  const [alignmentMode, setAlignmentMode] = useState<'STRATIGRAPHIC' | 'ABSOLUTE'>('STRATIGRAPHIC');
  const [selectedFormationCode, setSelectedFormationCode] = useState<string>('F_KPL');

  // Key comparison wells with their Kopili formation top depths
  const correlationWells = [
    {
      id: 'OIL-ACTIVE-001',
      name: 'OIL-ACTIVE-001 (Rig #14)',
      kopiliTopMD: 2915,
      currentMD: telemetry.md,
      status: 'Active Drilling (Upper Barail to Kopili transition)',
      incidents: []
    },
    {
      id: 'OIL-W017',
      name: 'NHKT-318 (OIL-W017)',
      kopiliTopMD: 2860,
      currentMD: 3480,
      status: 'Drilled 2021 (Analogue 92%)',
      incidents: [
        { depth: 2974, deltaFromKopiliTop: 114, type: 'STUCK_PIPE', label: 'Stuck Pipe @ 2974m (114m into Kopili)', npt: '28.5h NPT' }
      ]
    },
    {
      id: 'OIL-W024',
      name: 'MRN-184 (OIL-W024)',
      kopiliTopMD: 2940,
      currentMD: 3620,
      status: 'Drilled 2022 (Analogue 88%)',
      incidents: [
        { depth: 3011, deltaFromKopiliTop: 71, type: 'PACK_OFF', label: 'Pack-off @ 3011m (71m into Kopili)', npt: '14.8h NPT' }
      ]
    },
    {
      id: 'OIL-W031',
      name: 'NHKT-329 (OIL-W031)',
      kopiliTopMD: 2900,
      currentMD: 3380,
      status: 'Drilled 2023 (Analogue 81%)',
      incidents: [
        { depth: 2958, deltaFromKopiliTop: 58, type: 'TORQUE_SPIKE', label: 'Torque Anomaly @ 2958m (58m into Kopili)', npt: '8.5h NPT' }
      ]
    },
    {
      id: 'OIL-W052',
      name: 'BGJ-028 (OIL-W052)',
      kopiliTopMD: 2925,
      currentMD: 3950,
      status: 'Drilled 2023 (Analogue 79%)',
      incidents: [
        { depth: 2982, deltaFromKopiliTop: 57, type: 'STUCK_PIPE', label: 'Stuck Pipe @ 2982m (57m into Kopili)', npt: '36.0h NPT' }
      ]
    }
  ];

  const selectedFormation = STANDARD_FORMATIONS.find(f => f.code === selectedFormationCode) || STANDARD_FORMATIONS[4];

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21] font-mono text-xs">
      {/* Header Bar */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            F
          </span>
          <span className="font-bold text-stone-900 uppercase">
            FORMATION INTELLIGENCE & STRATIGRAPHIC CORRELATION
          </span>
        </div>

        {/* Alignment Mode Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-stone-500 text-[11px]">DATUM ALIGNMENT:</span>
          <div className="flex border border-[#cfcbbf] bg-[#f4f2ea]">
            <button
              onClick={() => setAlignmentMode('STRATIGRAPHIC')}
              className={`px-3 py-1 text-xs ${alignmentMode === 'STRATIGRAPHIC' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-[#eae6db]'}`}
            >
              STRATIGRAPHIC HORIZON (TOP KOPILI)
            </button>
            <button
              onClick={() => setAlignmentMode('ABSOLUTE')}
              className={`px-3 py-1 text-xs ${alignmentMode === 'ABSOLUTE' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-[#eae6db]'}`}
            >
              TRUE MEASURED DEPTH (MD)
            </button>
          </div>
        </div>
      </div>

      <div className="p-3 space-y-4">
        {/* Core Concept Banner */}
        <div className="p-3 bg-[#f2efe6] border border-[#d3cebe] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-stone-900 uppercase block mb-0.5">
              GEOLOGICAL EQUIVALENCE VS RAW DEPTH MATCHING:
            </span>
            <span className="text-stone-600 font-sans text-[11px]">
              Tectonic folding in the Assam shelf causes the Kopili Shale horizon top to vary across fault blocks:
              Active well intersects top at <strong>2915m</strong>, W017 at <strong>2860m</strong> (-55m), and W024 at <strong>2940m</strong> (+25m).
              NWIS-X synchronizes risk envelopes by stratigraphic depth into formation rather than blind depth matching.
            </span>
          </div>
          <div className="px-2.5 py-1 bg-white border border-[#dad5c8] text-right font-mono text-[10px]">
            <div className="text-stone-500">CORRELATION HORIZON:</div>
            <div className="font-bold text-emerald-800">Kopili Marine Shale (F_KPL)</div>
          </div>
        </div>

        {/* Stratigraphic Cross-Section Well Columns Canvas */}
        <div className="border border-[#dad5c8] bg-white p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#eae6dc]">
            <div className="text-xs font-bold text-stone-900">
              CROSS-SECTION WELL COLUMNS ({alignmentMode === 'STRATIGRAPHIC' ? 'ALIGNED TO TOP OF KOPILI SHALE = 0m DATUM' : 'ALIGNED TO TRUE MEASURED DEPTH MD'})
            </div>
            <div className="text-[10px] text-stone-500 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-[#dfd6c0] border border-stone-400"></span> Upper Barail Sandstone
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-[#656d73]"></span> Kopili Marine Shale
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rust-600"></span> Historical Incident
              </span>
            </div>
          </div>

          {/* Columns Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {correlationWells.map((well) => {
              const isActive = well.id === 'OIL-ACTIVE-001';

              // Visual offsets for alignment
              const topBarailOffset = alignmentMode === 'STRATIGRAPHIC' ? 0 : (well.kopiliTopMD - 2860) * 1.2;

              return (
                <div key={well.id} className={`p-2.5 border flex flex-col justify-between ${
                  isActive ? 'border-stone-900 bg-[#f9f8f4]' : 'border-[#dedad0] bg-[#faf9f6]'
                }`}>
                  {/* Well Label */}
                  <div className="pb-2 border-b border-[#dad5c8] mb-3">
                    <div className="font-bold text-stone-900 truncate">{well.name}</div>
                    <div className="text-[10px] text-stone-500">{well.status}</div>
                    <div className="text-[10px] font-bold text-amber-800 mt-1">
                      Kopili Top: {well.kopiliTopMD} m MD
                    </div>
                  </div>

                  {/* Geological Column Representation */}
                  <div className="relative h-64 border border-stone-400 flex flex-col overflow-hidden bg-stone-100 my-2">
                    {/* Upper Barail Sand Layer */}
                    <div 
                      className="bg-[#dfd6c0] border-b-2 border-amber-600 relative flex items-center justify-center p-1 text-[9px] text-stone-700 font-bold"
                      style={{ height: alignmentMode === 'STRATIGRAPHIC' ? '80px' : `${Math.max(40, (well.kopiliTopMD - 2750) * 0.8)}px` }}
                    >
                      <span>Upper Barail Sandstone</span>
                      <span className="absolute bottom-1 right-1 text-[8px] text-amber-900 font-normal">
                        Base: {well.kopiliTopMD}m
                      </span>
                    </div>

                    {/* Stratigraphic Alignment Horizon Line */}
                    <div className="w-full h-1 bg-amber-500 flex items-center justify-between px-1 text-[8px] text-white font-bold select-none">
                      <span>DATUM HORIZON</span>
                      <span>{well.kopiliTopMD}m MD</span>
                    </div>

                    {/* Kopili Shale Layer */}
                    <div className="bg-[#656d73] flex-1 relative p-1.5 text-[9px] text-white">
                      <div className="font-bold">Kopili Shale</div>
                      <div className="text-[8px] text-stone-300">Reactive Smectite Facies</div>

                      {/* Incident Markers inside Kopili */}
                      {well.incidents.map((inc, i) => (
                        <div
                          key={i}
                          className="absolute left-2 right-2 bg-rust-700 text-white p-1 text-[8px] border border-rust-900 shadow-xs"
                          style={{
                            top: `${Math.min(90, Math.max(15, inc.deltaFromKopiliTop * 0.65))}px`
                          }}
                        >
                          <div className="font-bold">{inc.label}</div>
                          <div className="text-stone-200">{inc.npt}</div>
                        </div>
                      ))}

                      {/* Active well bit indicator */}
                      {isActive && (
                        <div 
                          className="absolute left-0 right-0 border-t-2 border-stone-900 bg-stone-900 text-white p-0.5 text-[8px] font-bold text-center"
                          style={{
                            top: telemetry.md >= 2915 ? `${(telemetry.md - 2915) * 1.5}px` : '0px'
                          }}
                        >
                          CURRENT BIT: {telemetry.md.toFixed(1)}m MD
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footnote details */}
                  <div className="text-[10px] text-stone-600 bg-white p-1.5 border border-[#dad5c8] mt-2">
                    <div>Pore Pressure: <strong>11.2 ppg</strong></div>
                    <div>Fracture Grad: <strong>15.6 ppg</strong></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Formation Knowledge Catalog Card */}
        <div className="border border-[#dad5c8] bg-white p-3">
          <div className="text-xs font-bold text-stone-900 border-b border-[#dad5c8] pb-1.5 mb-2 flex items-center justify-between">
            <span>UPPER ASSAM LITHO-STRATIGRAPHIC CHARACTERISTICS</span>
            <div className="flex gap-1">
              {STANDARD_FORMATIONS.map(f => (
                <button
                  key={f.code}
                  onClick={() => setSelectedFormationCode(f.code)}
                  className={`px-2 py-0.5 text-[10px] ${selectedFormationCode === f.code ? 'bg-stone-900 text-white font-bold' : 'bg-stone-100 text-stone-700'}`}
                >
                  {f.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs bg-[#faf9f4] p-3 border border-[#eae6dc]">
            <div>
              <div className="text-stone-500 text-[10px]">FORMATION NAME</div>
              <div className="font-bold text-stone-900 text-sm">{selectedFormation.name} ({selectedFormation.code})</div>
              <div className="text-stone-600 text-[10px] mt-0.5">Assam Shelf Continental-to-Marine Sequence</div>
            </div>

            <div>
              <div className="text-stone-500 text-[10px]">LITHOLOGY & TEXTURE</div>
              <div className="text-stone-800 text-[11px] font-sans">{selectedFormation.lithology}</div>
            </div>

            <div>
              <div className="text-stone-500 text-[10px]">PRESSURE REGIME & ECD MARGIN</div>
              <div className="text-stone-800 font-bold">{selectedFormation.pressureRegime}</div>
              <div className="text-[10px] text-stone-600">
                Pore: {selectedFormation.porePressureEcd} ppg | Frac: {selectedFormation.fractureGradientEcd} ppg
              </div>
            </div>

            <div>
              <div className="text-stone-500 text-[10px]">OPERATIONAL DRILLING ISSUES</div>
              <div className="text-rust-700 font-sans text-[11px]">{selectedFormation.historicalRiskNotes}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
