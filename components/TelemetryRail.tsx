'use client';

import React from 'react';
import { ActiveWellTelemetry } from '../lib/types';

interface TelemetryRailProps {
  telemetry: ActiveWellTelemetry;
  onJumpToDepth?: (md: number) => void;
}

export const TelemetryRail: React.FC<TelemetryRailProps> = ({ telemetry }) => {
  const isTorqueHigh = telemetry.torque > 16.0;
  const isRopLow = telemetry.rop < 12.0;
  const isSppElevated = telemetry.spp > 2480;

  return (
    <div className="w-full bg-[#f2f0e8] border-b border-[#cfcbbf] text-[#1c1e21] text-xs select-none">
      {/* Upper Meta Sub-bar */}
      <div className="px-3 py-1 bg-[#eae6dc] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3 text-[11px]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span className="font-semibold text-stone-900 tracking-tight">ACTIVE RIG CONSOLE: {telemetry.wellName}</span>
          </div>
          <span className="text-stone-400">|</span>
          <span className="text-stone-600 font-mono">FIELD: {telemetry.field}</span>
          <span className="text-stone-400">|</span>
          <span className="text-stone-600 font-mono">
            STRATIGRAPHY: <strong className="text-stone-900">{telemetry.currentFormation.name}</strong> ({telemetry.currentFormation.code})
          </span>
        </div>

        <div className="flex items-center gap-4 text-[10px] font-mono">
          <div className="flex items-center gap-1">
            <span className="text-stone-500">NEXT TRANSITION:</span>
            <span className="font-semibold text-stone-800">
              Kopili Shale @ {telemetry.nextFormationTransitionMD.toFixed(1)} m MD
            </span>
            <span className="text-stone-500">
              ({telemetry.nextFormationTransitionMD - telemetry.md > 0 
                ? `-${(telemetry.nextFormationTransitionMD - telemetry.md).toFixed(1)}m` 
                : `+${(telemetry.md - telemetry.nextFormationTransitionMD).toFixed(1)}m PENETRATED`})
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-0.5 border border-[#c4bead] bg-[#faf8f2]">
            <span className="text-stone-500">STATE:</span>
            <span className={`font-bold ${telemetry.status === 'CRITICAL_HOLD' ? 'text-rust-600' : 'text-emerald-700'}`}>
              {telemetry.status}
            </span>
          </div>
        </div>
      </div>

      {/* Main Dense Telemetry Grid Rail */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-12 divide-x divide-[#dad5c8] font-mono">
        {/* MD */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">DEPTH MD</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.md.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">m</span>
          </div>
        </div>

        {/* TVD */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">DEPTH TVD</div>
          <div className="text-sm font-bold text-stone-800 tabular-nums">
            {telemetry.tvd.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">m</span>
          </div>
        </div>

        {/* ROP */}
        <div className={`px-2.5 py-1.5 ${isRopLow ? 'bg-[#fff5e8]' : 'bg-[#fbfaf6]'}`}>
          <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">
            <span>ROP</span>
            {isRopLow && <span className="text-ochre-700 font-bold">DECAY</span>}
          </div>
          <div className={`text-sm font-bold tabular-nums ${isRopLow ? 'text-ochre-800' : 'text-stone-900'}`}>
            {telemetry.rop.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">m/h</span>
          </div>
        </div>

        {/* TORQUE */}
        <div className={`px-2.5 py-1.5 ${isTorqueHigh ? 'bg-[#fdf0ed]' : 'bg-[#fbfaf6]'}`}>
          <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">
            <span>TORQUE</span>
            {isTorqueHigh && <span className="text-rust-600 font-bold">HIGH</span>}
          </div>
          <div className={`text-sm font-bold tabular-nums ${isTorqueHigh ? 'text-rust-600' : 'text-stone-900'}`}>
            {telemetry.torque.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">kNm</span>
          </div>
        </div>

        {/* RPM */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">ROTARY SPEED</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.rpm} <span className="text-[10px] font-normal text-stone-500">rpm</span>
          </div>
        </div>

        {/* WOB */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">WEIGHT ON BIT</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.wob} <span className="text-[10px] font-normal text-stone-500">kN</span>
          </div>
        </div>

        {/* SPP */}
        <div className={`px-2.5 py-1.5 ${isSppElevated ? 'bg-[#fdf0ed]' : 'bg-[#fbfaf6]'}`}>
          <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">
            <span>STANDPIPE PRESS</span>
            {isSppElevated && <span className="text-rust-600 font-bold">CREEP</span>}
          </div>
          <div className={`text-sm font-bold tabular-nums ${isSppElevated ? 'text-rust-600' : 'text-stone-900'}`}>
            {telemetry.spp} <span className="text-[10px] font-normal text-stone-500">psi</span>
          </div>
        </div>

        {/* FLOW IN */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">FLOW RATE IN</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.flowRate} <span className="text-[10px] font-normal text-stone-500">gpm</span>
          </div>
        </div>

        {/* FLOW OUT */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">FLOW OUT / RET</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.flowOutPct.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">%</span>
          </div>
        </div>

        {/* MUD WEIGHT */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">ACTIVE MUD WT</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.mudWeight.toFixed(1)} <span className="text-[10px] font-normal text-stone-500">ppg</span>
          </div>
        </div>

        {/* ECD */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">ANNULAR ECD</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.ecd.toFixed(2)} <span className="text-[10px] font-normal text-stone-500">ppg</span>
          </div>
        </div>

        {/* HOOKLOAD */}
        <div className="px-2.5 py-1.5 bg-[#fbfaf6]">
          <div className="text-[9px] uppercase tracking-wider text-stone-500 font-sans font-medium">HOOKLOAD</div>
          <div className="text-sm font-bold text-stone-900 tabular-nums">
            {telemetry.hookLoadKlbf} <span className="text-[10px] font-normal text-stone-500">klbf</span>
          </div>
        </div>
      </div>
    </div>
  );
};
