'use client';

import React, { useState } from 'react';
import { ActiveWellTelemetry, RiskForecastItem } from '../lib/types';
import { STANDARD_FORMATIONS } from '../lib/syntheticData';

interface AheadOfBitTrackProps {
  telemetry: ActiveWellTelemetry;
  primaryRisk: RiskForecastItem;
  onSelectIncident?: (incident: any) => void;
}

export const AheadOfBitTrack: React.FC<AheadOfBitTrackProps> = ({ telemetry, primaryRisk, onSelectIncident }) => {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const currentMD = telemetry.md;
  // Track visual window: 40m behind bit, up to 210m ahead of bit
  const startMD = Math.floor(currentMD - 35);
  const endMD = Math.ceil(currentMD + 215);
  const totalSpan = endMD - startMD;

  // Coordinate helper: maps depth to percentage across the track
  const getPct = (depth: number) => {
    return Math.max(0, Math.min(100, ((depth - startMD) / totalSpan) * 100));
  };

  // Formation boundary: Kopili Shale top @ 2915m
  const transitionDepth = 2915.0;

  // Critical risk window
  const riskStartMD = 2950;
  const riskEndMD = 2990;

  // Historical incident clusters in this stratigraphical corridor
  const historicalIncidents = [
    {
      id: 'INC-W031-01',
      wellId: 'OIL-W031',
      wellName: 'NHKT-329',
      depth: 2958,
      type: 'TORQUE_SPIKE',
      severity: 'HIGH',
      label: 'OIL-W031: Torque Spike (2958m)',
      details: 'Erratic torque swing to 22 kNm; BHA vibration in Upper Kopili'
    },
    {
      id: 'INC-W067-01',
      wellId: 'OIL-W067',
      wellName: 'DKM-044',
      depth: 2965,
      type: 'PACK_OFF',
      severity: 'HIGH',
      label: 'OIL-W067: Annular Pack-off (2965m)',
      details: 'Pack-off during connection; cleared with tandem high-vis sweeps'
    },
    {
      id: 'INC-W017-01',
      wellId: 'OIL-W017',
      wellName: 'NHKT-318',
      depth: 2974,
      type: 'STUCK_PIPE',
      severity: 'CRITICAL',
      label: 'OIL-W017: Mechanically Stuck (2974m)',
      details: 'String stuck 59m into Kopili shale. 80 klbf overpull. Freed with 40 bbl glycol pill. 28.5 hrs NPT.'
    },
    {
      id: 'INC-W052-01',
      wellId: 'OIL-W052',
      wellName: 'BGJ-028',
      depth: 2982,
      type: 'STUCK_PIPE',
      severity: 'CRITICAL',
      label: 'OIL-W052: Stuck Pipe (2982m)',
      details: 'Differential & mechanical sticking; mud weight was 10.2 ppg vs 11.1 ppg pore pressure'
    },
    {
      id: 'INC-W024-01',
      wellId: 'OIL-W024',
      wellName: 'MRN-184',
      depth: 3011,
      type: 'PACK_OFF',
      severity: 'HIGH',
      label: 'OIL-W024: Severe Pack-off (3011m)',
      details: 'BHA bridging above stabilizer; 270 klbf overpull. 14.8 hrs NPT.'
    }
  ];

  return (
    <div className="w-full bg-[#fcfbfa] border border-[#cfcbbf] text-[#1c1e21] shadow-none">
      {/* Track Header Bar */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-stone-700 flex items-center justify-center text-[8px] text-white font-mono font-bold">
            T
          </div>
          <span className="font-mono text-xs font-bold tracking-tight text-stone-900 uppercase">
            AHEAD-OF-BIT DEPTH TRACK (LOGICAL INTERVAL: {startMD}m – {endMD}m MD)
          </span>
          <span className="text-stone-400">|</span>
          <span className="text-[11px] font-mono text-stone-600">
            LOOKAHEAD HORIZON: <span className="font-bold text-stone-900">+200 METRES</span>
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-[#b0a688] border border-stone-500"></span>
            <span className="text-stone-600">Upper Barail Sand</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-[#656d73] border border-stone-600"></span>
            <span className="text-stone-600">Kopili Marine Shale</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-[#c24b32] border border-rust-700"></span>
            <span className="text-stone-700 font-semibold">Predicted High-Risk Zone</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-rust-600"></span>
            <span className="text-stone-600">Historical Incident Cluster</span>
          </div>
        </div>
      </div>

      {/* Main Depth Visualizer Canvas */}
      <div className="p-4 bg-[#fbfaf6]">
        {/* Distance Horizon Indicators */}
        <div className="relative h-6 border-b border-[#d8d4c7] mb-2 font-mono text-[10px] text-stone-500 select-none">
          {/* Current Depth */}
          <div 
            className="absolute -top-1 transform -translate-x-1/2 flex flex-col items-center z-20"
            style={{ left: `${getPct(currentMD)}%` }}
          >
            <span className="px-1.5 py-0.5 bg-stone-900 text-white font-bold text-[9px] rounded-none">
              BIT @ {currentMD.toFixed(1)}m
            </span>
            <span className="w-0.5 h-2 bg-stone-900"></span>
          </div>

          {/* +50m */}
          <div 
            className="absolute top-1 transform -translate-x-1/2 flex items-center gap-1"
            style={{ left: `${getPct(currentMD + 50)}%` }}
          >
            <span className="h-3 w-px bg-stone-400"></span>
            <span className="text-stone-600 font-semibold">+50m ({Math.round(currentMD + 50)}m)</span>
          </div>

          {/* +100m */}
          <div 
            className="absolute top-1 transform -translate-x-1/2 flex items-center gap-1"
            style={{ left: `${getPct(currentMD + 100)}%` }}
          >
            <span className="h-3 w-px bg-stone-400"></span>
            <span className="text-stone-700 font-bold">+100m ({Math.round(currentMD + 100)}m)</span>
          </div>

          {/* +200m */}
          <div 
            className="absolute top-1 transform -translate-x-1/2 flex items-center gap-1"
            style={{ left: `${getPct(currentMD + 200)}%` }}
          >
            <span className="h-3 w-px bg-stone-400"></span>
            <span className="text-stone-600 font-semibold">+200m ({Math.round(currentMD + 200)}m)</span>
          </div>
        </div>

        {/* Stratigraphic Formations Ribbon */}
        <div className="relative h-10 w-full border border-[#cfcbbf] flex overflow-hidden mb-3">
          {/* Upper Barail Sandstone block */}
          <div 
            className="h-full bg-[#dfd6c0] flex items-center px-2 text-[11px] font-mono font-semibold text-stone-800 border-r-2 border-stone-800 z-10"
            style={{ width: `${getPct(transitionDepth)}%` }}
          >
            <div className="truncate">
              Upper Barail Sandstone (2450m – {transitionDepth}m)
            </div>
          </div>

          {/* Kopili Shale block */}
          <div 
            className="h-full bg-[#8c9499] flex items-center px-2 text-[11px] font-mono font-semibold text-white flex-1"
          >
            <div className="truncate">
              Kopili Shale Formation (Transition @ {transitionDepth}m MD — High In-Situ Tectonic Stress)
            </div>
          </div>

          {/* Formation Boundary Marker */}
          <div 
            className="absolute top-0 bottom-0 z-20 flex flex-col items-center pointer-events-none"
            style={{ left: `${getPct(transitionDepth)}%` }}
          >
            <div className="px-1.5 py-0.5 bg-stone-900 text-amber-300 font-mono text-[9px] font-bold tracking-wider uppercase border border-amber-400">
              BOUNDARY: 2915.0m
            </div>
            <div className="w-0.5 flex-1 bg-amber-500"></div>
          </div>
        </div>

        {/* Risk & Incident Cluster Track */}
        <div className="relative h-28 w-full bg-[#f4f2ea] border border-[#cfcbbf] overflow-visible">
          {/* Depth Scale Ruler */}
          <div className="absolute top-0 inset-x-0 h-4 border-b border-[#dad5c8] bg-[#ebe7dc] flex justify-between px-2 font-mono text-[9px] text-stone-500 select-none">
            <span>{startMD} m</span>
            <span>{Math.round(startMD + totalSpan * 0.25)} m</span>
            <span>{Math.round(startMD + totalSpan * 0.50)} m</span>
            <span>{Math.round(startMD + totalSpan * 0.75)} m</span>
            <span>{endMD} m</span>
          </div>

          {/* Predicted Critical Risk Interval Envelope (2950m - 2990m) */}
          <div 
            className="absolute top-4 bottom-0 bg-red-100/60 border-x-2 border-dashed border-rust-600 flex flex-col justify-between p-1 z-0 pointer-events-none"
            style={{
              left: `${getPct(riskStartMD)}%`,
              width: `${getPct(riskEndMD) - getPct(riskStartMD)}%`
            }}
          >
            <div className="text-[9px] font-mono font-bold text-rust-800 tracking-tight flex items-center justify-between bg-white/70 px-1 py-0.5 border border-rust-200">
              <span>HIGH-RISK WINDOW</span>
              <span>2950–2990m MD</span>
            </div>
            <div className="text-[8px] font-mono text-rust-900 bg-white/80 px-1 py-0.5 border border-rust-200 truncate">
              Pack-Off / Stuck Pipe (5 Analogue Wells)
            </div>
          </div>

          {/* Elevated Risk Warning Onset (2940m) */}
          <div 
            className="absolute top-4 bottom-0 border-l border-amber-600 z-10"
            style={{ left: `${getPct(2940)}%` }}
          >
            <span className="absolute -top-3 -left-10 px-1 py-0.5 bg-amber-100 text-amber-900 border border-amber-400 font-mono text-[8px] font-bold whitespace-nowrap">
              ELEVATED RISK ONSET: 2940m
            </span>
          </div>

          {/* Historical Incident Pins */}
          {historicalIncidents.map((inc) => {
            const isHovered = hoveredItem === inc.id;
            return (
              <div
                key={inc.id}
                className="absolute top-6 transform -translate-x-1/2 z-20 cursor-pointer group"
                style={{ left: `${getPct(inc.depth)}%` }}
                onMouseEnter={() => setHoveredItem(inc.id)}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={() => onSelectIncident && onSelectIncident(inc)}
              >
                {/* Pin Head */}
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-xs border ${
                  inc.severity === 'CRITICAL' 
                    ? 'bg-rust-600 border-rust-800 text-white' 
                    : 'bg-ochre-600 border-ochre-800 text-white'
                }`}>
                  <span className="text-[8px] font-mono font-bold">!</span>
                </div>
                {/* Stem */}
                <div className={`w-0.5 h-8 mx-auto ${inc.severity === 'CRITICAL' ? 'bg-rust-600' : 'bg-ochre-600'}`}></div>

                {/* Depth tag */}
                <div className="mt-0.5 text-[8px] font-mono font-bold text-stone-700 bg-white/90 px-1 border border-stone-300 whitespace-nowrap">
                  {inc.wellName} ({inc.depth}m)
                </div>

                {/* Tooltip on Hover */}
                {isHovered && (
                  <div className="absolute bottom-14 left-1/2 transform -translate-x-1/2 w-64 bg-[#1f2327] text-white p-2 text-[10px] font-mono shadow-md border border-stone-600 z-50 pointer-events-none">
                    <div className="font-bold text-amber-400 border-b border-stone-700 pb-1 mb-1">
                      {inc.label}
                    </div>
                    <div className="text-stone-300 text-[9px] mb-1">
                      {inc.details}
                    </div>
                    <div className="text-[8px] text-stone-400">
                      Click to inspect source DDR report
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Live Bit Drill String & Collar Line */}
          <div 
            className="absolute top-0 bottom-0 z-30 flex flex-col items-center pointer-events-none"
            style={{ left: `${getPct(currentMD)}%` }}
          >
            <div className="w-1 h-full bg-stone-900 relative">
              {/* Drill bit icon / indicator */}
              <div className="absolute top-10 -left-2.5 w-6 h-6 bg-stone-900 text-white flex items-center justify-center border-2 border-white text-[9px] font-mono font-bold shadow-sm">
                BIT
              </div>
            </div>
          </div>
        </div>

        {/* Narrative Operational Trace Strip */}
        <div className="mt-2.5 p-2 bg-[#eae7dc] border border-[#cfcbbf] flex flex-wrap items-center justify-between text-[11px] font-mono gap-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-stone-800 text-white font-bold text-[9px]">
              ENGINEERING SUMMARY
            </span>
            <span className="text-stone-800">
              Current MD: <strong>{currentMD.toFixed(1)} m</strong> | 
              Transition: <strong>2915.0 m</strong> | 
              Elevated Risk Starts: <strong>2940.0 m</strong> | 
              High-Risk Interval: <strong className="text-rust-700">2950–2990 m</strong> | 
              Stuck-Pipe Cluster: <strong className="text-rust-700">~2974 m (OIL-W017)</strong>
            </span>
          </div>

          <div className="text-stone-600 text-[10px]">
            Lead Distance: <strong className="text-stone-900">{Math.max(0, (2950 - currentMD)).toFixed(1)} m ahead of bit</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
