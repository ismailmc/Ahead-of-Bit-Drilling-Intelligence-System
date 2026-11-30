'use client';

import React, { useState } from 'react';
import { ActiveWellTelemetry, HistoricalWell, SimilarityWeights, WellSimilarityScore } from '../lib/types';
import { HISTORICAL_WELLS } from '../lib/syntheticData';
import { DEFAULT_SIMILARITY_WEIGHTS, calculateWellSimilarity, rankAnalogousWells } from '../lib/similarityEngine';

interface OffsetSimilarityViewProps {
  telemetry: ActiveWellTelemetry;
  onSelectWell?: (well: HistoricalWell) => void;
}

export const OffsetSimilarityView: React.FC<OffsetSimilarityViewProps> = ({ telemetry, onSelectWell }) => {
  const [weights, setWeights] = useState<SimilarityWeights>(DEFAULT_SIMILARITY_WEIGHTS);
  const [selectedWellIds, setSelectedWellIds] = useState<string[]>(['OIL-W017', 'OIL-W024', 'OIL-W031', 'OIL-W004']);
  const [searchQuery, setSearchQuery] = useState('');

  // Re-rank all wells dynamically with active weights
  const rankedScores: WellSimilarityScore[] = rankAnalogousWells(telemetry, HISTORICAL_WELLS, weights);

  const handleWeightChange = (key: keyof SimilarityWeights, val: number) => {
    setWeights(prev => ({ ...prev, [key]: val }));
  };

  const handleResetWeights = () => {
    setWeights(DEFAULT_SIMILARITY_WEIGHTS);
  };

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  // Selected comparison wells objects
  const comparisonWells = selectedWellIds.map(id => {
    const well = HISTORICAL_WELLS.find(w => w.id === id) || HISTORICAL_WELLS[0];
    const score = calculateWellSimilarity(telemetry, well, weights);
    return { well, score };
  });

  const filteredRankings = rankedScores.filter(s => 
    s.wellId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.wellName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21] font-mono text-xs">
      {/* Top Header */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            S
          </span>
          <span className="font-bold text-stone-900 uppercase">
            OFFSET-WELL SIMILARITY ENGINE (MULTI-FACTOR WEIGHTED ALGORITHM)
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-stone-500">ALGORITHM:</span>
          <span className="font-semibold text-stone-800">
            DETERMINISTIC STRATIGRAPHIC-OPERATIONAL DISTANCE METRIC
          </span>
          <button
            onClick={handleResetWeights}
            className="px-2 py-0.5 bg-[#f4f2ea] hover:bg-[#eae6db] border border-[#cfcbbf] text-stone-700"
          >
            RESET WEIGHTS
          </button>
        </div>
      </div>

      {/* Main Grid: Configurable Weights & Multi-Well Matrix */}
      <div className="p-3 space-y-4">
        {/* Configurable Sliders Strip */}
        <div className="p-3 bg-[#f2efe6] border border-[#d3cebe]">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#dad5c8] text-xs font-bold text-stone-800">
            <span>CONFIGURABLE SIMILARITY WEIGHT MATRIX</span>
            <span className="text-[10px] text-stone-500 font-normal">
              Active Sum: {(totalWeight * 100).toFixed(0)}% (Weights normalize automatically)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {/* Formation */}
            <div className="p-2 bg-white border border-[#dad5c8]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-stone-900">FORMATION / GEOLOGY</span>
                <span className="font-bold text-emerald-800">{Math.round(weights.formation * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.60"
                step="0.05"
                value={weights.formation}
                onChange={(e) => handleWeightChange('formation', parseFloat(e.target.value))}
                className="w-full h-1.5 accent-stone-900"
              />
              <div className="text-[9px] text-stone-500 mt-1">Stratigraphic horizons & pore pressure regime</div>
            </div>

            {/* Operational */}
            <div className="p-2 bg-white border border-[#dad5c8]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-stone-900">OPERATIONAL PROFILE</span>
                <span className="font-bold text-emerald-800">{Math.round(weights.operational * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.60"
                step="0.05"
                value={weights.operational}
                onChange={(e) => handleWeightChange('operational', parseFloat(e.target.value))}
                className="w-full h-1.5 accent-stone-900"
              />
              <div className="text-[9px] text-stone-500 mt-1">Mud chemistry, bit type, casing schedule</div>
            </div>

            {/* Depth */}
            <div className="p-2 bg-white border border-[#dad5c8]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-stone-900">DEPTH CORRELATION</span>
                <span className="font-bold text-emerald-800">{Math.round(weights.depth * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.60"
                step="0.05"
                value={weights.depth}
                onChange={(e) => handleWeightChange('depth', parseFloat(e.target.value))}
                className="w-full h-1.5 accent-stone-900"
              />
              <div className="text-[9px] text-stone-500 mt-1">Target interval depth alignment (MD/TVD)</div>
            </div>

            {/* Proximity */}
            <div className="p-2 bg-white border border-[#dad5c8]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-stone-900">GEOGRAPHIC PROXIMITY</span>
                <span className="font-bold text-stone-700">{Math.round(weights.proximity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.60"
                step="0.05"
                value={weights.proximity}
                onChange={(e) => handleWeightChange('proximity', parseFloat(e.target.value))}
                className="w-full h-1.5 accent-stone-900"
              />
              <div className="text-[9px] text-stone-500 mt-1">Haversine surface wellhead distance</div>
            </div>

            {/* Trajectory */}
            <div className="p-2 bg-white border border-[#dad5c8]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-stone-900">TRAJECTORY / ANGLE</span>
                <span className="font-bold text-stone-700">{Math.round(weights.trajectory * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.60"
                step="0.05"
                value={weights.trajectory}
                onChange={(e) => handleWeightChange('trajectory', parseFloat(e.target.value))}
                className="w-full h-1.5 accent-stone-900"
              />
              <div className="text-[9px] text-stone-500 mt-1">Well inclination, build/drop profile</div>
            </div>
          </div>
        </div>

        {/* Multi-Well Side-by-Side Comparison Matrix */}
        <div className="border border-[#dad5c8] bg-white">
          <div className="px-3 py-1.5 bg-[#eae7de] border-b border-[#dad5c8] flex items-center justify-between font-bold text-stone-900">
            <span>MULTI-OFFSET DEEP COMPARISON MATRIX (ACTIVE WELL VS TOP ANALOGUES VS CLOSEST WELL)</span>
            <span className="text-[10px] text-stone-500 font-normal">
              Showing active well against key reference wells
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#f0ede4] border-b border-[#dad5c8] text-stone-700">
                  <th className="p-2 text-left w-48 border-r border-[#dad5c8]">ATTRIBUTE / SCORE</th>
                  <th className="p-2 text-left border-r border-[#dad5c8] bg-[#e6ebe7]">
                    <div className="font-bold text-stone-900">OIL-ACTIVE-001</div>
                    <div className="text-[10px] text-stone-600 font-normal">Active Well (Rig #14)</div>
                  </th>
                  {comparisonWells.map(({ well, score }) => (
                    <th key={well.id} className="p-2 text-left border-r border-[#dad5c8]">
                      <div className="font-bold text-stone-900">{well.name}</div>
                      <div className="text-[10px] text-stone-600 font-normal">
                        Distance: {score.distanceKm} km | Overall: <strong className={score.overallScore > 85 ? 'text-emerald-700' : 'text-stone-700'}>{score.overallScore}%</strong>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dad5c8]">
                {/* Overall Score */}
                <tr className="bg-[#faf9f4] font-bold">
                  <td className="p-2 border-r border-[#dad5c8] text-stone-800">OVERALL SIMILARITY</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#edf2ee] text-emerald-900">100% (TARGET)</td>
                  {comparisonWells.map(({ score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8]">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${score.overallScore >= 88 ? 'text-emerald-800' : (score.overallScore >= 75 ? 'text-blue-800' : 'text-stone-700')}`}>
                          {score.overallScore}%
                        </span>
                        <div className="w-16 h-2 bg-stone-200 overflow-hidden">
                          <div
                            className={`h-full ${score.overallScore >= 88 ? 'bg-emerald-700' : 'bg-stone-500'}`}
                            style={{ width: `${score.overallScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Formation Score */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Formation Similarity (30%)</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-600">100%</td>
                  {comparisonWells.map(({ score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8] font-semibold text-emerald-800">
                      {score.formationScore}%
                    </td>
                  ))}
                </tr>

                {/* Operational Profile Score */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Operational Profile (25%)</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-600">100%</td>
                  {comparisonWells.map(({ score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8] font-semibold text-emerald-800">
                      {score.operationalScore}%
                    </td>
                  ))}
                </tr>

                {/* Depth Score */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Depth Correlation (20%)</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-600">100%</td>
                  {comparisonWells.map(({ score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8] font-semibold text-stone-800">
                      {score.depthScore}%
                    </td>
                  ))}
                </tr>

                {/* Geographic Proximity Score */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Geographic Proximity (15%)</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-600">0.0 km (100%)</td>
                  {comparisonWells.map(({ score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8] text-stone-700">
                      {score.distanceKm} km ({score.geographicScore}%)
                    </td>
                  ))}
                </tr>

                {/* Trajectory Score */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Trajectory Similarity (10%)</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-600">DIRECTIONAL_S</td>
                  {comparisonWells.map(({ well, score }) => (
                    <td key={score.wellId} className="p-2 border-r border-[#dad5c8] text-stone-700">
                      {well.trajectory} ({score.trajectoryScore}%)
                    </td>
                  ))}
                </tr>

                {/* Active Formation Interval */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Kopili Shale Horizon Top</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-900 font-bold">2915.0 m MD</td>
                  {comparisonWells.map(({ well }) => {
                    const top = well.formations.find(f => f.code === 'F_KPL')?.topMD;
                    return (
                      <td key={well.id} className="p-2 border-r border-[#dad5c8] text-stone-800">
                        {top ? `${top} m MD` : 'NOT INTERSECTED'}
                      </td>
                    );
                  })}
                </tr>

                {/* Mud System */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Mud System In Use</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-stone-800">KCL-Polymer (10.4 ppg)</td>
                  {comparisonWells.map(({ well }) => (
                    <td key={well.id} className="p-2 border-r border-[#dad5c8] text-stone-700 text-[11px]">
                      {well.mudSystem}
                    </td>
                  ))}
                </tr>

                {/* Historical Incident History */}
                <tr>
                  <td className="p-2 border-r border-[#dad5c8] text-stone-600">Historical Incidents</td>
                  <td className="p-2 border-r border-[#dad5c8] bg-[#f4f7f5] text-emerald-800">Active Drilling</td>
                  {comparisonWells.map(({ well }) => (
                    <td key={well.id} className="p-2 border-r border-[#dad5c8] text-stone-800">
                      {well.incidents.length > 0 ? (
                        <div className="space-y-1">
                          {well.incidents.map(i => (
                            <div key={i.id} className="text-[10px]">
                              <span className="font-bold text-rust-700">{i.type}</span> @ {i.depthMD}m ({i.nptHours}h NPT)
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-stone-400">None</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Full Filterable Offset Table */}
        <div className="border border-[#dad5c8] bg-white">
          <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3 font-bold text-stone-900">
            <span>FULL REGIONAL OFFSET WELL DATABASE (80 WELLS RANKED BY ANALOGOUS SCORE)</span>
            <input
              type="text"
              placeholder="Search well by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-2 py-0.5 bg-[#fcfbfa] border border-[#cfcbbf] text-xs font-mono font-normal outline-none w-56"
            />
          </div>

          <div className="max-h-64 overflow-y-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead className="sticky top-0 bg-[#f0ede4] border-b border-[#dad5c8] text-stone-600">
                <tr>
                  <th className="p-1.5 text-left">RANK</th>
                  <th className="p-1.5 text-left">WELL ID & NAME</th>
                  <th className="p-1.5 text-right">OVERALL %</th>
                  <th className="p-1.5 text-right">FORMATION %</th>
                  <th className="p-1.5 text-right">OPERATIONAL %</th>
                  <th className="p-1.5 text-right">DEPTH %</th>
                  <th className="p-1.5 text-right">DISTANCE</th>
                  <th className="p-1.5 text-center">INCIDENTS</th>
                  <th className="p-1.5 text-left">GEOLOGICAL RATIONALE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dad5c8]">
                {filteredRankings.map((score, idx) => (
                  <tr key={score.wellId} className="hover:bg-[#f7f5ed] transition-colors">
                    <td className="p-1.5 font-bold text-stone-500">#{idx + 1}</td>
                    <td className="p-1.5 font-bold text-stone-900">{score.wellName}</td>
                    <td className="p-1.5 text-right font-bold text-emerald-800">{score.overallScore}%</td>
                    <td className="p-1.5 text-right text-stone-700">{score.formationScore}%</td>
                    <td className="p-1.5 text-right text-stone-700">{score.operationalScore}%</td>
                    <td className="p-1.5 text-right text-stone-700">{score.depthScore}%</td>
                    <td className="p-1.5 text-right text-stone-700">{score.distanceKm} km</td>
                    <td className="p-1.5 text-center">
                      <span className={`px-1 py-0.2 font-bold ${
                        score.highestSeverity === 'CRITICAL' ? 'bg-rust-100 text-rust-800 border border-rust-300' :
                        (score.highestSeverity === 'HIGH' ? 'bg-ochre-100 text-ochre-800 border border-ochre-300' : 'text-stone-500')
                      }`}>
                        {score.matchedIncidentsCount}
                      </span>
                    </td>
                    <td className="p-1.5 text-stone-600 text-[10px] font-sans truncate max-w-xs">
                      {score.geologicalRationale}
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
