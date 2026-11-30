'use client';

import React, { useEffect, useRef, useState } from 'react';
import { HistoricalWell, ActiveWellTelemetry, WellSimilarityScore } from '../lib/types';
import { HISTORICAL_WELLS } from '../lib/syntheticData';
import { calculateWellSimilarity } from '../lib/similarityEngine';

interface InteractiveMapProps {
  telemetry: ActiveWellTelemetry;
  onSelectWell?: (well: HistoricalWell) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ telemetry, onSelectWell }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const radiusCircleRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  const [selectedRadiusKm, setSelectedRadiusKm] = useState<number>(5);
  const [filterIncidentType, setFilterIncidentType] = useState<string>('ALL');
  const [colorMode, setColorMode] = useState<'SIMILARITY' | 'INCIDENT'>('SIMILARITY');
  const [selectedWell, setSelectedWell] = useState<HistoricalWell | null>(HISTORICAL_WELLS[0]); // OIL-W017

  // Pre-calculate similarity scores for all wells
  const scoredWells: { well: HistoricalWell; score: WellSimilarityScore }[] = HISTORICAL_WELLS.map(w => ({
    well: w,
    score: calculateWellSimilarity(telemetry, w)
  }));

  // Selected well score
  const selectedWellScore = selectedWell ? calculateWellSimilarity(telemetry, selectedWell) : null;

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let isMounted = true;

    // Dynamically import Leaflet to prevent SSR window reference error
    import('leaflet').then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        // Center on Naharkatiya / Duliajan Oil Field
        const map = L.map(mapContainerRef.current, {
          center: [27.2915, 95.3421],
          zoom: 12,
          zoomControl: true,
          attributionControl: false
        });

        // Add clean map tiles (OpenStreetMap standard)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        mapInstanceRef.current = map;
        markersLayerRef.current = L.layerGroup().addTo(map);
      }

      const map = mapInstanceRef.current;
      const markersLayer = markersLayerRef.current;
      markersLayer.clearLayers();

      // Radius circle around active well
      if (radiusCircleRef.current) {
        map.removeLayer(radiusCircleRef.current);
      }

      const radiusCircle = L.circle([27.2915, 95.3421], {
        radius: selectedRadiusKm * 1000,
        color: '#1b5e48',
        weight: 1.5,
        fillColor: '#1b5e48',
        fillOpacity: 0.05,
        dashArray: '4, 4'
      }).addTo(map);
      radiusCircleRef.current = radiusCircle;

      // Active Well Marker (Bold black square with target symbol)
      const activeIcon = L.divIcon({
        className: 'custom-active-well-marker',
        html: `
          <div style="position: relative; width: 26px; height: 26px; background: #1c1e21; border: 2px solid #ffffff; box-shadow: 0 0 0 2px #1c1e21; display: flex; items-center; justify-content: center; color: white; font-family: monospace; font-size: 10px; font-weight: bold;">
            A
            <div style="position: absolute; bottom: -18px; left: 50%; transform: translateX(-50%); background: #1c1e21; color: white; padding: 1px 4px; font-size: 8px; font-family: monospace; white-space: nowrap; border: 1px solid #ffffff;">
              ACTIVE RIG
            </div>
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      L.marker([27.2915, 95.3421], { icon: activeIcon })
        .bindTooltip('OIL-ACTIVE-001 (Naharkatiya Rig #14)', { permanent: false })
        .addTo(markersLayer);

      // Render Historical Wells
      scoredWells.forEach(({ well, score }) => {
        // Filter by incident type if chosen
        if (filterIncidentType !== 'ALL') {
          const hasIncident = well.incidents.some(i => i.type === filterIncidentType);
          if (!hasIncident) return;
        }

        // Color calculation
        let markerColor = '#8c9499';
        if (colorMode === 'SIMILARITY') {
          if (score.overallScore >= 88) markerColor = '#1e6b52'; // Petroleum green (top analogue)
          else if (score.overallScore >= 75) markerColor = '#345579'; // Slate blue
          else if (score.overallScore >= 55) markerColor = '#b87c1c'; // Ochre
          else markerColor = '#9e998e'; // Low similarity
        } else {
          // Incident mode
          if (well.incidents.some(i => i.type === 'STUCK_PIPE')) markerColor = '#a73b24';
          else if (well.incidents.some(i => i.type === 'PACK_OFF')) markerColor = '#c24b32';
          else if (well.incidents.some(i => i.type === 'MUD_LOSS')) markerColor = '#b87c1c';
          else if (well.incidents.some(i => i.type === 'KICK')) markerColor = '#7030a0';
          else markerColor = '#5c646b';
        }

        const isCanonical = well.id === 'OIL-W017' || well.id === 'OIL-W024' || well.id === 'OIL-W004';
        const markerSize = isCanonical ? 18 : 12;

        const wellIcon = L.divIcon({
          className: 'custom-offset-marker',
          html: `
            <div style="width: ${markerSize}px; height: ${markerSize}px; background: ${markerColor}; border: ${isCanonical ? '2px solid #ffffff' : '1px solid #ffffff'}; box-shadow: 0 1px 3px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: ${isCanonical ? '8px' : '7px'}; font-family: monospace; font-weight: bold; cursor: pointer;">
              ${well.id.replace('OIL-W', '')}
            </div>
          `,
          iconSize: [markerSize, markerSize],
          iconAnchor: [markerSize / 2, markerSize / 2]
        });

        const marker = L.marker([well.latitude, well.longitude], { icon: wellIcon }).addTo(markersLayer);

        marker.on('click', () => {
          setSelectedWell(well);
          if (onSelectWell) onSelectWell(well);
        });

        marker.bindTooltip(
          `<strong>${well.name}</strong><br/>Distance: ${score.distanceKm} km<br/>Similarity: ${score.overallScore}%<br/>Incidents: ${well.incidents.length}`,
          { direction: 'top', offset: [0, -8] }
        );
      });
    });

    return () => {
      isMounted = false;
    };
  }, [telemetry, selectedRadiusKm, filterIncidentType, colorMode]);

  return (
    <div className="w-full bg-[#fbfaf6] border border-[#cfcbbf] text-[#1c1e21]">
      {/* Map Control Toolbar */}
      <div className="px-3 py-2 bg-[#eae7de] border-b border-[#dad5c8] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-stone-800 flex items-center justify-center text-[7px] text-white font-bold">
            M
          </span>
          <span className="font-bold text-stone-900 uppercase">
            GIS OFFSET CORRELATION MATRIX (UPPER ASSAM BASIN)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Radius Selector */}
          <div className="flex items-center gap-1">
            <span className="text-stone-500">RADIUS:</span>
            <div className="flex border border-[#cfcbbf] bg-[#f4f2ea]">
              {[1, 3, 5, 10, 25].map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRadiusKm(r)}
                  className={`px-2 py-0.5 ${selectedRadiusKm === r ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-[#eae6db]'}`}
                >
                  {r}km
                </button>
              ))}
            </div>
          </div>

          {/* Color Mode */}
          <div className="flex items-center gap-1">
            <span className="text-stone-500">STYLE:</span>
            <div className="flex border border-[#cfcbbf] bg-[#f4f2ea]">
              <button
                onClick={() => setColorMode('SIMILARITY')}
                className={`px-2 py-0.5 ${colorMode === 'SIMILARITY' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700'}`}
              >
                SIMILARITY %
              </button>
              <button
                onClick={() => setColorMode('INCIDENT')}
                className={`px-2 py-0.5 ${colorMode === 'INCIDENT' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700'}`}
              >
                INCIDENT TYPE
              </button>
            </div>
          </div>

          {/* Incident Filter */}
          <div className="flex items-center gap-1">
            <span className="text-stone-500">INCIDENT:</span>
            <select
              value={filterIncidentType}
              onChange={(e) => setFilterIncidentType(e.target.value)}
              className="px-2 py-0.5 bg-[#f4f2ea] border border-[#cfcbbf] text-stone-800 font-mono text-xs outline-none"
            >
              <option value="ALL">ALL INCIDENTS</option>
              <option value="STUCK_PIPE">STUCK PIPE</option>
              <option value="PACK_OFF">PACK-OFF</option>
              <option value="MUD_LOSS">MUD LOSS</option>
              <option value="TORQUE_SPIKE">TORQUE SPIKE</option>
              <option value="KICK">KICK</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Map and Comparison Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Map Canvas */}
        <div className="lg:col-span-7 h-[460px] relative border-b lg:border-b-0 lg:border-r border-[#cfcbbf]">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Overlay Map Legend */}
          <div className="absolute bottom-2 left-2 z-1000 bg-[#ffffffea] border border-stone-400 p-2 font-mono text-[10px] space-y-1 shadow-xs pointer-events-none">
            <div className="font-bold text-stone-800 border-b border-stone-300 pb-0.5">MAP LEGEND</div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-stone-900 border border-white text-white flex items-center justify-center font-bold text-[7px]">A</span>
              <span>Active Well (Rig #14)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#1e6b52]"></span>
              <span>High Analogue (&gt;88% Similarity)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#345579]"></span>
              <span>Moderate Analogue (75–87%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#b87c1c]"></span>
              <span>Low Analogue (50–74%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#9e998e]"></span>
              <span>Non-Analogous (&lt;50%)</span>
            </div>
          </div>
        </div>

        {/* Right Side Comparison Inspection Panel */}
        <div className="lg:col-span-5 p-3 flex flex-col justify-between bg-[#faf8f2] text-xs font-mono">
          {/* Key Distinction Callout Banner */}
          <div className="p-2.5 bg-[#f2ede0] border border-[#cfcbbf] mb-3">
            <div className="text-[10px] font-bold text-stone-900 uppercase flex items-center justify-between mb-1">
              <span>CRITICAL SPATIAL DISTINCTION:</span>
              <span className="px-1.5 py-0.2 bg-stone-800 text-white text-[9px]">ENGINEERING PRINCIPLE</span>
            </div>
            <p className="text-[11px] text-stone-700 leading-snug font-sans">
              <strong>Geographically near wells are NOT always geologically analogous.</strong> Fault block displacement, different stratigraphic depths, and dissimilar mud programs mean the closest well (e.g. OIL-W004 at 0.6 km) may have low relevance compared to an offset well 2.1 km or 4.8 km away.
            </p>
          </div>

          {/* Side Comparison Table for Selected Well */}
          {selectedWell && selectedWellScore ? (
            <div className="border border-[#dad5c8] bg-white flex-1 flex flex-col justify-between">
              <div>
                <div className="p-2 bg-[#eae7de] border-b border-[#dad5c8] flex items-center justify-between font-bold text-stone-900">
                  <span>INSPECTED OFFSET: {selectedWell.name}</span>
                  <span className={`px-2 py-0.5 text-[10px] ${
                    selectedWellScore.overallScore >= 88 ? 'bg-emerald-700 text-white' : 'bg-stone-700 text-white'
                  }`}>
                    {selectedWellScore.overallScore}% OVERALL SIMILARITY
                  </span>
                </div>

                <div className="p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#f9f8f4] p-2 border border-[#eae6dc]">
                    <div>
                      <span className="text-stone-500">SURFACE DISTANCE:</span>{' '}
                      <strong className="text-stone-900">{selectedWellScore.distanceKm} km</strong>
                    </div>
                    <div>
                      <span className="text-stone-500">RIG / SPUD:</span>{' '}
                      <span>{selectedWell.rigId} ({selectedWell.spudYear})</span>
                    </div>
                    <div>
                      <span className="text-stone-500">TRAJECTORY:</span>{' '}
                      <span>{selectedWell.trajectory} ({selectedWell.maxInclinationDeg}°)</span>
                    </div>
                    <div>
                      <span className="text-stone-500">TOTAL DEPTH:</span>{' '}
                      <span>{selectedWell.totalDepthMD} m MD</span>
                    </div>
                  </div>

                  {/* Component Similarity Breakdown Table */}
                  <div className="border border-[#e2decfa0] divide-y divide-[#e2decfa0] text-[11px]">
                    <div className="grid grid-cols-12 px-2 py-1 bg-[#f4f2ea] font-semibold text-stone-600">
                      <div className="col-span-6">SIMILARITY COMPONENT</div>
                      <div className="col-span-3 text-center">WEIGHT</div>
                      <div className="col-span-3 text-right">SCORE</div>
                    </div>
                    <div className="grid grid-cols-12 px-2 py-1 items-center">
                      <div className="col-span-6">Formation / Stratigraphy</div>
                      <div className="col-span-3 text-center text-stone-500">30%</div>
                      <div className="col-span-3 text-right font-bold text-emerald-800">{selectedWellScore.formationScore}%</div>
                    </div>
                    <div className="grid grid-cols-12 px-2 py-1 items-center">
                      <div className="col-span-6">Operational Profile / Mud</div>
                      <div className="col-span-3 text-center text-stone-500">25%</div>
                      <div className="col-span-3 text-right font-bold text-emerald-800">{selectedWellScore.operationalScore}%</div>
                    </div>
                    <div className="grid grid-cols-12 px-2 py-1 items-center">
                      <div className="col-span-6">Depth Correlation</div>
                      <div className="col-span-3 text-center text-stone-500">20%</div>
                      <div className="col-span-3 text-right font-bold text-emerald-800">{selectedWellScore.depthScore}%</div>
                    </div>
                    <div className="grid grid-cols-12 px-2 py-1 items-center">
                      <div className="col-span-6">Geographic Proximity</div>
                      <div className="col-span-3 text-center text-stone-500">15%</div>
                      <div className="col-span-3 text-right font-bold text-stone-700">{selectedWellScore.geographicScore}%</div>
                    </div>
                    <div className="grid grid-cols-12 px-2 py-1 items-center">
                      <div className="col-span-6">Trajectory / Angle</div>
                      <div className="col-span-3 text-center text-stone-500">10%</div>
                      <div className="col-span-3 text-right font-bold text-stone-700">{selectedWellScore.trajectoryScore}%</div>
                    </div>
                  </div>

                  {/* Geological Rationale */}
                  <div className="p-2 bg-[#f4f2ea] border border-[#e0dcce] text-[11px] text-stone-700 font-sans">
                    <strong>Geological Rationale:</strong> {selectedWellScore.geologicalRationale}
                  </div>

                  {/* Incidents in this well */}
                  <div className="text-[11px]">
                    <div className="font-semibold text-stone-800 mb-1">
                      Historical Incidents ({selectedWell.incidents.length} recorded):
                    </div>
                    {selectedWell.incidents.length > 0 ? (
                      <div className="space-y-1">
                        {selectedWell.incidents.map((inc) => (
                          <div key={inc.id} className="p-1.5 bg-[#fbfaf6] border border-[#e5e2d8] text-[10px]">
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-rust-700">{inc.type.replace('_', ' ')} @ {inc.depthMD}m MD</span>
                              <span>NPT: {inc.nptHours}h</span>
                            </div>
                            <div className="text-stone-600 line-clamp-1">{inc.summary}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-stone-500 italic text-[10px]">No major drilling problems logged in this section.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Select Benchmark Shortcuts */}
              <div className="p-2 bg-[#eae7de] border-t border-[#dad5c8] flex items-center justify-between text-[10px]">
                <span className="text-stone-500">COMPARE BENCHMARKS:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setSelectedWell(HISTORICAL_WELLS[0])} // W017
                    className="px-2 py-0.5 bg-stone-900 text-white font-bold hover:bg-stone-800"
                  >
                    OIL-W017 (92%)
                  </button>
                  <button
                    onClick={() => setSelectedWell(HISTORICAL_WELLS[1])} // W024
                    className="px-2 py-0.5 bg-stone-800 text-white font-bold hover:bg-stone-700"
                  >
                    OIL-W024 (88%)
                  </button>
                  <button
                    onClick={() => setSelectedWell(HISTORICAL_WELLS[3])} // W004
                    className="px-2 py-0.5 bg-stone-300 text-stone-800 font-bold hover:bg-stone-400"
                  >
                    OIL-W004 (41%)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 text-stone-500 text-center">Click any well on the map to inspect its similarity score.</div>
          )}
        </div>
      </div>
    </div>
  );
};
