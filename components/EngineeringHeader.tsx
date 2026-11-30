'use client';

import React from 'react';
import { ActiveWellTelemetry } from '../lib/types';

interface EngineeringHeaderProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  telemetry: ActiveWellTelemetry;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (meters: number) => void;
  onReset: () => void;
  onJumpCheckpoint: (md: number) => void;
  simSpeed: number;
  onChangeSimSpeed: (speed: number) => void;
}

export const EngineeringHeader: React.FC<EngineeringHeaderProps> = ({
  activeTab,
  onSelectTab,
  telemetry,
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
  onJumpCheckpoint,
  simSpeed,
  onChangeSimSpeed
}) => {
  const tabs = [
    { id: 'OPERATIONS', label: '1. OPERATIONS' },
    { id: 'OFFSET_INTELLIGENCE', label: '2. OFFSET INTELLIGENCE' },
    { id: 'FORMATIONS', label: '3. FORMATIONS' },
    { id: 'EVENTS_MOTIFS', label: '4. EVENTS & MOTIFS' },
    { id: 'DOCUMENTS', label: '5. DOCUMENTS & CONFLICTS' },
    { id: 'INSTITUTIONAL_MEMORY', label: '6. INSTITUTIONAL MEMORY' },
  ];

  return (
    <header className="w-full bg-[#1c1e21] text-stone-200 border-b border-stone-800 select-none font-mono">
      {/* Upper System Strip */}
      <div className="px-3 py-1.5 bg-[#141618] border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Title and Identification */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 bg-amber-500 text-black flex items-center justify-center font-bold text-[9px]">
              NX
            </span>
            <span className="font-bold tracking-tight text-white text-sm">
              NWIS-X
            </span>
            <span className="text-stone-400 text-xs hidden sm:inline">
              // Ahead-of-Bit Nearby Wells Intelligence System
            </span>
          </div>
          <span className="text-stone-600 hidden md:inline">|</span>
          <span className="text-[11px] text-stone-400 hidden md:inline">
            OIL INDIA LIMITED — eRTMAC CO-PILOT
          </span>
        </div>

        {/* eRTMAC Status & Synthetic Disclaimer */}
        <div className="flex items-center gap-4 text-[10px]">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-stone-900 border border-stone-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-stone-300">eRTMAC TELEMETRY:</span>
            <span className="font-bold text-emerald-400">ONLINE (RT-FEED-01)</span>
          </div>

          <div className="px-2 py-0.5 bg-amber-950/60 border border-amber-700 text-amber-300 hidden lg:inline">
            PROTOTYPE DEMONSTRATION — SYNTHETIC DRILLING DATA (SIH26121)
          </div>
        </div>
      </div>

      {/* Simulator Control Rail */}
      <div className="px-3 py-2 bg-[#222529] border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Active Telemetry Anchor */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-stone-400">SIMULATOR CONTROLS:</span>
          <div className="flex items-center gap-1 bg-stone-900 border border-stone-700 p-0.5">
            <button
              onClick={onTogglePlay}
              className={`px-3 py-1 font-bold text-xs flex items-center gap-1 transition-colors ${
                isPlaying ? 'bg-amber-600 text-white' : 'bg-emerald-700 text-white hover:bg-emerald-600'
              }`}
            >
              <span>{isPlaying ? 'PAUSE ||' : 'AUTO-DRILL ▶'}</span>
            </button>
            <button
              onClick={() => onStep(1.0)}
              className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs"
              title="Drill forward 1 meter"
            >
              +1.0m
            </button>
            <button
              onClick={() => onStep(5.0)}
              className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs"
              title="Drill forward 5 meters"
            >
              +5.0m
            </button>
            <button
              onClick={onReset}
              className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs"
              title="Reset simulation to initial baseline"
            >
              RESET
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 text-[10px] text-stone-400">
            <span>SPEED:</span>
            <div className="flex border border-stone-700 bg-stone-900">
              {[1, 2, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => onChangeSimSpeed(s)}
                  className={`px-1.5 py-0.5 ${simSpeed === s ? 'bg-stone-700 text-white font-bold' : 'text-stone-400 hover:bg-stone-800'}`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Demo Scenario Quick Checkpoints */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-stone-400 hidden xl:inline">DEMO CHECKPOINTS:</span>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => onJumpCheckpoint(2860)}
              className={`px-2 py-0.5 text-[10px] border ${
                Math.abs(telemetry.md - 2860) < 5 
                  ? 'bg-stone-100 text-stone-900 font-bold border-white' 
                  : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
              }`}
            >
              1. BASELINE (2860m)
            </button>
            <button
              onClick={() => onJumpCheckpoint(2912)}
              className={`px-2 py-0.5 text-[10px] border ${
                Math.abs(telemetry.md - 2912) < 4 
                  ? 'bg-stone-100 text-stone-900 font-bold border-white' 
                  : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
              }`}
            >
              2. TRANSITION (2912m)
            </button>
            <button
              onClick={() => onJumpCheckpoint(2935)}
              className={`px-2 py-0.5 text-[10px] border ${
                Math.abs(telemetry.md - 2935) < 5 
                  ? 'bg-amber-400 text-stone-950 font-bold border-amber-300' 
                  : 'bg-amber-950/80 text-amber-300 border-amber-700 hover:bg-amber-900'
              }`}
            >
              3. AHEAD-OF-BIT ALERT (2935m)
            </button>
            <button
              onClick={() => onJumpCheckpoint(2968)}
              className={`px-2 py-0.5 text-[10px] border ${
                Math.abs(telemetry.md - 2968) < 5 
                  ? 'bg-rust-500 text-white font-bold border-rust-400' 
                  : 'bg-rust-950/80 text-rust-300 border-rust-700 hover:bg-rust-900'
              }`}
            >
              4. CRITICAL WINDOW (2968m)
            </button>
          </div>
        </div>
      </div>

      {/* Main Workstation Navigation Bar */}
      <nav className="px-3 bg-[#181a1d] flex flex-wrap items-center gap-1 border-b border-stone-700 text-xs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`px-4 py-2 font-bold tracking-tight border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-amber-400 text-white bg-stone-800/80'
                : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-800/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
