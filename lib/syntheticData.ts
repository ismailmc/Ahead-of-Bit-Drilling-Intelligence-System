import { HistoricalWell, FormationHorizon, IncidentRecord, IngestedDocument, DocumentContradiction, ActiveWellTelemetry } from './types';

export const STANDARD_FORMATIONS: FormationHorizon[] = [
  {
    name: 'Dhekiajuli Formation',
    code: 'F_DHK',
    topMD: 0,
    baseMD: 850,
    topTVD: 0,
    baseTVD: 850,
    lithology: 'Unconsolidated pebbles, coarse sand, soft clay',
    color: '#d4c5a9',
    pressureRegime: 'HYDROSTATIC',
    porePressureEcd: 8.4,
    fractureGradientEcd: 12.8,
    drillabilityRating: 'HIGH',
    historicalRiskNotes: 'Surface washouts, high ROP, hole cleaning crucial.'
  },
  {
    name: 'Tipam Sandstone Group',
    code: 'F_TPM',
    topMD: 850,
    baseMD: 1920,
    topTVD: 850,
    baseTVD: 1910,
    lithology: 'Massive medium-grained sub-arkosic sandstone with minor siltstone',
    color: '#d9be8b',
    pressureRegime: 'HYDROSTATIC',
    porePressureEcd: 8.6,
    fractureGradientEcd: 13.5,
    drillabilityRating: 'HIGH',
    historicalRiskNotes: 'Partial to total mud seepage/loss in fractured thief sands.'
  },
  {
    name: 'Bokabil Formation',
    code: 'F_BKB',
    topMD: 1920,
    baseMD: 2450,
    topTVD: 1910,
    baseTVD: 2420,
    lithology: 'Interbedded siltstone, claystone and fine laminated sandstone',
    color: '#9ba4a7',
    pressureRegime: 'HYDROSTATIC',
    porePressureEcd: 9.1,
    fractureGradientEcd: 14.1,
    drillabilityRating: 'MEDIUM',
    historicalRiskNotes: 'Moderate reactive clay swelling; bit balling in water-based muds.'
  },
  {
    name: 'Upper Barail Sandstone',
    code: 'F_BRL',
    topMD: 2450,
    baseMD: 2915,
    topTVD: 2420,
    baseTVD: 2875,
    lithology: 'Interbedded carbonaceous sandstone, shaly coal, fine quartz arenite',
    color: '#b0a688',
    pressureRegime: 'HYDROSTATIC',
    porePressureEcd: 9.8,
    fractureGradientEcd: 14.8,
    drillabilityRating: 'MEDIUM',
    historicalRiskNotes: 'Coal seam caving, differential sticking against depleted permeable sands.'
  },
  {
    name: 'Kopili Shale Formation',
    code: 'F_KPL',
    topMD: 2915,
    baseMD: 3420,
    topTVD: 2875,
    baseTVD: 3360,
    lithology: 'Fissile smectite-illite marine shale, splintery carbonaceous bands',
    color: '#656d73',
    pressureRegime: 'MILD_OVERPRESSURE',
    porePressureEcd: 11.2,
    fractureGradientEcd: 15.6,
    drillabilityRating: 'DIFFICULT',
    historicalRiskNotes: 'High tectonic stress, severe sloughing, hole pack-off and mechanical stuck pipe.'
  },
  {
    name: 'Disang Group',
    code: 'F_DSG',
    topMD: 3420,
    baseMD: 4200,
    topTVD: 3360,
    baseTVD: 4120,
    lithology: 'Dark grey to black splintery indurated marine shale, minor quartzite',
    color: '#464c52',
    pressureRegime: 'SEVERE_OVERPRESSURE',
    porePressureEcd: 12.8,
    fractureGradientEcd: 16.9,
    drillabilityRating: 'ERRATIC',
    historicalRiskNotes: 'Abnormal pore pressure ramp, gas kicks, narrow drilling window.'
  }
];

// Active well starting state
export const INITIAL_ACTIVE_WELL: ActiveWellTelemetry = {
  wellId: 'OIL-ACTIVE-001',
  wellName: 'NHKT-342/B (Active Rig #14)',
  field: 'Naharkatiya South Block',
  timestamp: new Date().toISOString(),
  md: 2860.0,
  tvd: 2824.5,
  currentFormation: STANDARD_FORMATIONS[3], // Upper Barail Sandstone
  nextFormationTransitionMD: 2915.0, // Kopili boundary
  rop: 17.8, // m/h
  torque: 12.4, // kNm
  rpm: 122,
  wob: 118, // kN
  spp: 2340, // psi
  flowRate: 640, // gpm
  flowOutPct: 99.4,
  mudWeight: 10.4, // ppg
  ecd: 10.9, // ppg
  pitVolumeM3: 42.8,
  gasUnits: 14,
  hookLoadKlbf: 238,
  status: 'DRILLING'
};

// Base coordinates: Naharkatiya / Duliajan Assam (Oil India HQ)
const BASE_LAT = 27.2915;
const BASE_LON = 95.3421;

// Haversine distance in km
export function calculateGeoDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Generate 80 synthetic offset wells with realistic domain correlations
export const HISTORICAL_WELLS: HistoricalWell[] = [
  {
    id: 'OIL-W017',
    name: 'NHKT-318 (OIL-W017)',
    field: 'Naharkatiya South',
    block: 'Central Fault Block IV',
    rigId: 'OIL-Rig-09',
    spudYear: 2021,
    latitude: BASE_LAT + 0.0142, // ~2.1 km
    longitude: BASE_LON + 0.0125,
    totalDepthMD: 3480,
    totalDepthTVD: 3410,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 28.4,
    targetHorizon: 'Kopili-Disang Transition',
    mudSystem: 'KCL-Glycol Inhibitive Water-Based Mud (10.6 ppg)',
    casingProgram: '13-3/8" @ 1100m, 9-5/8" @ 2860m, 7" Liner @ 3450m',
    formations: STANDARD_FORMATIONS.map(f => ({
      ...f,
      topMD: f.code === 'F_KPL' ? 2860 : (f.code === 'F_DSG' ? 3390 : f.topMD - 55),
      baseMD: f.code === 'F_BRL' ? 2860 : (f.code === 'F_KPL' ? 3390 : f.baseMD - 55)
    })),
    incidents: [
      {
        id: 'INC-W017-01',
        wellId: 'OIL-W017',
        wellName: 'NHKT-318 (OIL-W017)',
        depthMD: 2974,
        depthTVD: 2920,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'STUCK_PIPE',
        severity: 'CRITICAL',
        nptHours: 28.5,
        date: '2021-08-14',
        summary: 'String mechanically stuck while backreaming 59m into Kopili shale. Cavings bridged BHA.',
        rootCause: 'Fissile reactive shale sloughing into borehole following rapid ROP drop and annular pack-off.',
        telemetrySignature: {
          torqueChangePct: 82.4,
          ropChangePct: -68.0,
          sppChangePct: 34.5,
          flowDeltaGpm: -45.0
        },
        mitigations: [
          { action: 'Jarred down with 80klbf force for 4 hours', successful: false, durationHours: 4.0, notes: 'No movement. Drillstring remained packed-off.' },
          { action: 'Spotted 40 bbls diesel-glycol lubricating pill, soaked 6 hrs', successful: true, durationHours: 11.5, notes: 'String freed on upward jar after circulation regained at reduced 420 gpm.' }
        ],
        sourceDocId: 'DOC-W017-DDR-043',
        sourceDocType: 'DDR',
        sourceDocExcerpt: '04:30 hrs: Sudden torque jump from 13.5 to 25 kNm at 2974m MD. Attempted to pull bit off bottom, experienced 75 klbf overpull. Annulus packed off; SPP spiked to 2950 psi.'
      },
      {
        id: 'INC-W017-02',
        wellId: 'OIL-W017',
        wellName: 'NHKT-318 (OIL-W017)',
        depthMD: 1680,
        depthTVD: 1675,
        formationCode: 'F_TPM',
        formationName: 'Tipam Sandstone Group',
        type: 'MUD_LOSS',
        severity: 'MODERATE',
        nptHours: 6.2,
        date: '2021-07-29',
        summary: 'Partial loss of 45 bbl/hr in porous Tipam sand.',
        rootCause: 'High thief zone permeability combined with 10.2 ppg ECD overbalance.',
        telemetrySignature: {
          torqueChangePct: -5.0,
          ropChangePct: 15.0,
          sppChangePct: -12.0,
          flowDeltaGpm: -80.0
        },
        mitigations: [
          { action: 'Pumped 25 bbl medium nut-plug LCM pill', successful: true, durationHours: 3.5, notes: 'Losses reduced to 3 bbl/hr. Resumed controlled drilling.' }
        ],
        sourceDocId: 'DOC-W017-WCR-017',
        sourceDocType: 'WCR',
        sourceDocExcerpt: 'Tipam section experienced 45 bbl/hr dynamic loss at 1680m. Mitigated by LCM pill.'
      }
    ]
  },
  {
    id: 'OIL-W024',
    name: 'MRN-184 (OIL-W024)',
    field: 'Moran West Fold',
    block: 'Moran Block II',
    rigId: 'OIL-Rig-04',
    spudYear: 2022,
    latitude: BASE_LAT - 0.0285, // ~4.8 km
    longitude: BASE_LON + 0.0312,
    totalDepthMD: 3620,
    totalDepthTVD: 3540,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 24.1,
    targetHorizon: 'Kopili Marine Base',
    mudSystem: 'Inhibitive Polymer KCL-PHPA (10.8 ppg)',
    casingProgram: '13-3/8" @ 1150m, 9-5/8" @ 2940m, 7" Liner',
    formations: STANDARD_FORMATIONS.map(f => ({
      ...f,
      topMD: f.code === 'F_KPL' ? 2940 : f.topMD + 25,
      baseMD: f.code === 'F_BRL' ? 2940 : f.baseMD + 25
    })),
    incidents: [
      {
        id: 'INC-W024-01',
        wellId: 'OIL-W024',
        wellName: 'MRN-184 (OIL-W024)',
        depthMD: 3011,
        depthTVD: 2955,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'PACK_OFF',
        severity: 'HIGH',
        nptHours: 14.8,
        date: '2022-11-03',
        summary: 'Severe annular pack-off and pipe stuck during connection at 3011m MD.',
        rootCause: 'Swelling shale cavings accumulation above 8-1/2" stabilizer blades due to inadequate annular velocity.',
        telemetrySignature: {
          torqueChangePct: 65.0,
          ropChangePct: -55.0,
          sppChangePct: 42.0,
          flowDeltaGpm: -30.0
        },
        mitigations: [
          { action: 'Worked string up and down with maximum safe hookload (270 klbf) while pumping 100 gpm', successful: false, durationHours: 3.5, notes: 'Pressure locked at 3200 psi.' },
          { action: 'Pumped acid wash pill and increased flow to 680 gpm to dislodge pack-off', successful: true, durationHours: 7.2, notes: 'Annular bridge broken. Retrieved heavy splintery shale cavings on shakers.' }
        ],
        sourceDocId: 'DOC-W024-DDR-051',
        sourceDocType: 'DDR',
        sourceDocExcerpt: 'DDR-051: Observed severe cyclic torque swings followed by standpipe pressure rising 450 psi. String hung up on connection at 3011m.'
      }
    ]
  },
  {
    id: 'OIL-W031',
    name: 'NHKT-329 (OIL-W031)',
    field: 'Naharkatiya South',
    block: 'Central Fault Block IV',
    rigId: 'OIL-Rig-12',
    spudYear: 2023,
    latitude: BASE_LAT + 0.0215, // ~3.4 km
    longitude: BASE_LON - 0.0180,
    totalDepthMD: 3380,
    totalDepthTVD: 3300,
    trajectory: 'DIRECTIONAL_J',
    maxInclinationDeg: 21.0,
    targetHorizon: 'Kopili Upper Sands',
    mudSystem: 'KCL-Polymer / Glycol (10.5 ppg)',
    casingProgram: '13-3/8" @ 1050m, 9-5/8" @ 2900m',
    formations: STANDARD_FORMATIONS.map(f => ({
      ...f,
      topMD: f.code === 'F_KPL' ? 2900 : f.topMD - 15,
      baseMD: f.code === 'F_BRL' ? 2900 : f.baseMD - 15
    })),
    incidents: [
      {
        id: 'INC-W031-01',
        wellId: 'OIL-W031',
        wellName: 'NHKT-329 (OIL-W031)',
        depthMD: 2958,
        depthTVD: 2912,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'TORQUE_SPIKE',
        severity: 'HIGH',
        nptHours: 8.5,
        date: '2023-04-19',
        summary: 'Severe torque cyclicity (>22 kNm) and erratic drag upon penetrating upper Kopili.',
        rootCause: 'Borehole enlargement and fractured shale blocks wedging PDC cutter face.',
        telemetrySignature: {
          torqueChangePct: 74.0,
          ropChangePct: -42.0,
          sppChangePct: 18.0,
          flowDeltaGpm: 0
        },
        mitigations: [
          { action: 'Controlled backreaming with high circulation and 40 bbl high-viscosity tandem sweep', successful: true, durationHours: 4.8, notes: 'Hole cleaned effectively; re-established stable torque.' }
        ],
        sourceDocId: 'DOC-W031-DDR-038',
        sourceDocType: 'DDR',
        sourceDocExcerpt: 'Torque fluctuated violently between 9 kNm and 24 kNm at 2958m. Pulled back 3 stands to wiper trip.'
      }
    ]
  },
  {
    id: 'OIL-W004',
    name: 'NHKT-295 (OIL-W004)',
    field: 'Naharkatiya Shallow',
    block: 'Upthrown Fault Segment A',
    rigId: 'OIL-Rig-02',
    spudYear: 2018,
    latitude: BASE_LAT + 0.0035, // ~0.6 km geographically VERY CLOSE!
    longitude: BASE_LON + 0.0040,
    totalDepthMD: 2150,
    totalDepthTVD: 2150,
    trajectory: 'VERTICAL',
    maxInclinationDeg: 1.8,
    targetHorizon: 'Tipam Gas Reservoir',
    mudSystem: 'Bentonite / Lignite Spud Mud (9.2 ppg)',
    casingProgram: '9-5/8" @ 600m, 5-1/2" Production Casing @ 2140m',
    formations: STANDARD_FORMATIONS.slice(0, 3), // Only top 3 formations!
    incidents: [
      {
        id: 'INC-W004-01',
        wellId: 'OIL-W004',
        wellName: 'NHKT-295 (OIL-W004)',
        depthMD: 1420,
        depthTVD: 1420,
        formationCode: 'F_TPM',
        formationName: 'Tipam Sandstone Group',
        type: 'MUD_LOSS',
        severity: 'LOW',
        nptHours: 2.5,
        date: '2018-03-12',
        summary: 'Seepage loss 15 bbl/hr in shallow porous sand.',
        rootCause: 'Thief sand differential pressure.',
        telemetrySignature: {
          torqueChangePct: 0,
          ropChangePct: 10,
          sppChangePct: -5,
          flowDeltaGpm: -30
        },
        mitigations: [
          { action: 'Added calcium carbonate LCM to mud pit', successful: true, durationHours: 1.5, notes: 'Losses stopped.' }
        ],
        sourceDocId: 'DOC-W004-WCR-004',
        sourceDocType: 'WCR',
        sourceDocExcerpt: 'Minor seepage loss in upper Tipam sand at 1420m.'
      }
    ]
  },
  {
    id: 'OIL-W052',
    name: 'BGJ-028 (OIL-W052)',
    field: 'Baghjan Structure',
    block: 'Baghjan High Thrust',
    rigId: 'OIL-Rig-16',
    spudYear: 2023,
    latitude: BASE_LAT + 0.042,
    longitude: BASE_LON + 0.055,
    totalDepthMD: 3950,
    totalDepthTVD: 3820,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 32.1,
    targetHorizon: 'Disang Deep Marine',
    mudSystem: 'High-Performance Water Based Mud (11.6 ppg)',
    casingProgram: '13-3/8" @ 1200m, 9-5/8" @ 3100m, 7" Liner',
    formations: STANDARD_FORMATIONS,
    incidents: [
      {
        id: 'INC-W052-01',
        wellId: 'OIL-W052',
        wellName: 'BGJ-028 (OIL-W052)',
        depthMD: 2982,
        depthTVD: 2910,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'STUCK_PIPE',
        severity: 'CRITICAL',
        nptHours: 36.0,
        date: '2023-09-02',
        summary: 'Differential and mechanical stuck pipe in fractured Kopili shale section.',
        rootCause: 'Underbalanced mud weight (10.2 ppg) versus formation pore pressure (11.1 ppg equivalent), leading to shale spalling and stuck string.',
        telemetrySignature: {
          torqueChangePct: 91.0,
          ropChangePct: -72.0,
          sppChangePct: 50.0,
          flowDeltaGpm: -60.0
        },
        mitigations: [
          { action: 'Jarred upwards at 90 klbf for 6 hours', successful: false, durationHours: 6.0, notes: 'String immovable.' },
          { action: 'Weighted up mud to 11.2 ppg, circulated 18 hrs, pumped lubricious oil pill', successful: true, durationHours: 22.0, notes: 'Drillstring released. Reamed hole thoroughly.' }
        ],
        sourceDocId: 'DOC-W052-INC-01',
        sourceDocType: 'INCIDENT_REPORT',
        sourceDocExcerpt: 'Baghjan-28 stuck pipe investigation confirms mud weight was insufficient to contain Kopili pore pressure at 2982m.'
      }
    ]
  },
  {
    id: 'OIL-W067',
    name: 'DKM-044 (OIL-W067)',
    field: 'Dikom Field',
    block: 'Dikom Fault Flank',
    rigId: 'OIL-Rig-07',
    spudYear: 2020,
    latitude: BASE_LAT - 0.038,
    longitude: BASE_LON - 0.022,
    totalDepthMD: 3510,
    totalDepthTVD: 3440,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 26.5,
    targetHorizon: 'Kopili Shales',
    mudSystem: 'KCL-PHPA (10.7 ppg)',
    casingProgram: '13-3/8" @ 1100m, 9-5/8" @ 2890m',
    formations: STANDARD_FORMATIONS,
    incidents: [
      {
        id: 'INC-W067-01',
        wellId: 'OIL-W067',
        wellName: 'DKM-044 (OIL-W067)',
        depthMD: 2965,
        depthTVD: 2908,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'PACK_OFF',
        severity: 'HIGH',
        nptHours: 11.0,
        date: '2020-10-12',
        summary: 'Pack-off event during wiper trip at 2965m MD.',
        rootCause: 'Sloughing shale cavings bridging tight clearance stabilizer.',
        telemetrySignature: {
          torqueChangePct: 60.0,
          ropChangePct: -40.0,
          sppChangePct: 38.0,
          flowDeltaGpm: -20.0
        },
        mitigations: [
          { action: 'High rate circulation (650 gpm) with tandem high-vis sweeps and reciprocation', successful: true, durationHours: 5.5, notes: 'Cavings washed out to surface. Shakers clogged with large splintery fragments.' }
        ],
        sourceDocId: 'DOC-W067-DDR-041',
        sourceDocType: 'DDR',
        sourceDocExcerpt: 'Encountered tight spot pulling out at 2965m. Pumped tandem pills to clean hole.'
      }
    ]
  },
  {
    id: 'OIL-W045',
    name: 'TGK-112 (OIL-W045)',
    field: 'Tengakhat Field',
    block: 'Tengakhat South',
    rigId: 'OIL-Rig-05',
    spudYear: 2021,
    latitude: BASE_LAT + 0.031,
    longitude: BASE_LON - 0.041,
    totalDepthMD: 3420,
    totalDepthTVD: 3350,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 22.8,
    targetHorizon: 'Barail-Kopili Boundary',
    mudSystem: 'KCL-Glycol (10.5 ppg)',
    casingProgram: '13-3/8" @ 1050m, 9-5/8" @ 2880m',
    formations: STANDARD_FORMATIONS,
    incidents: [
      {
        id: 'INC-W045-01',
        wellId: 'OIL-W045',
        wellName: 'TGK-112 (OIL-W045)',
        depthMD: 2988,
        depthTVD: 2925,
        formationCode: 'F_KPL',
        formationName: 'Kopili Shale Formation',
        type: 'STUCK_PIPE',
        severity: 'HIGH',
        nptHours: 19.2,
        date: '2021-04-05',
        summary: 'Drillstring stuck off bottom after experiencing severe torque spikes at 2988m.',
        rootCause: 'Shale borehole collapse due to vibration and bit bounce.',
        telemetrySignature: {
          torqueChangePct: 78.0,
          ropChangePct: -60.0,
          sppChangePct: 29.0,
          flowDeltaGpm: -35.0
        },
        mitigations: [
          { action: 'Worked torque and jarred downwards with 75 klbf', successful: true, durationHours: 8.4, notes: 'Drillstring freed after 8.4 hours of jarring and spotting 30 bbl pipe-lax pill.' }
        ],
        sourceDocId: 'DOC-W045-WCR-022',
        sourceDocType: 'WCR',
        sourceDocExcerpt: 'TGK-112 experienced mechanical sticking in Kopili at 2988m MD. Freed with pipe-lax pill.'
      }
    ]
  },
  {
    id: 'OIL-W078',
    name: 'PND-089 (OIL-W078)',
    field: 'Panidihing Field',
    block: 'Panidihing North Flank',
    rigId: 'OIL-Rig-18',
    spudYear: 2024,
    latitude: BASE_LAT - 0.045,
    longitude: BASE_LON + 0.062,
    totalDepthMD: 3850,
    totalDepthTVD: 3760,
    trajectory: 'DIRECTIONAL_S',
    maxInclinationDeg: 29.5,
    targetHorizon: 'Disang Overpressured Shales',
    mudSystem: 'Polymer Invert Emulsion (11.4 ppg)',
    casingProgram: '13-3/8" @ 1180m, 9-5/8" @ 3050m',
    formations: STANDARD_FORMATIONS,
    incidents: [
      {
        id: 'INC-W078-01',
        wellId: 'OIL-W078',
        wellName: 'PND-089 (OIL-W078)',
        depthMD: 3520,
        depthTVD: 3450,
        formationCode: 'F_DSG',
        formationName: 'Disang Group',
        type: 'KICK',
        severity: 'CRITICAL',
        nptHours: 42.0,
        date: '2024-02-18',
        summary: '18 bbl gas influx kick taken at 3520m MD in Disang shale transition.',
        rootCause: 'Rapid pore pressure ramp from 11.8 to 12.7 ppg equivalent.',
        telemetrySignature: {
          torqueChangePct: -10.0,
          ropChangePct: 85.0,
          sppChangePct: -25.0,
          flowDeltaGpm: 95.0
        },
        mitigations: [
          { action: 'Shut in BOP, recorded SIDPP 420 psi, SICP 580 psi, circulated out gas influx using Driller Method', successful: true, durationHours: 26.5, notes: 'Killed well with 12.9 ppg mud weight. Resumed drilling with adjusted window.' }
        ],
        sourceDocId: 'DOC-W078-INC-01',
        sourceDocType: 'INCIDENT_REPORT',
        sourceDocExcerpt: 'Disang formation kick detected by pit gain of 18 bbls. Successfully killed using Driller Method.'
      }
    ]
  }
];

// Generate remainder of the 80 historical wells programmatically with realistic geographic and geological distribution
for (let i = 8; i <= 80; i++) {
  const pad = i.toString().padStart(3, '0');
  const fieldIndex = i % 5;
  const fields = ['Naharkatiya South', 'Moran Central', 'Baghjan Flank', 'Dikom Deep', 'Tengakhat West'];
  const field = fields[fieldIndex];
  const angle = (i * 137.5) * (Math.PI / 180); // Golden angle distribution
  const radius = 1.0 + (i % 24) * 0.7; // 1.0 to ~18 km spread
  const dLat = (radius / 111) * Math.cos(angle);
  const dLon = (radius / (111 * Math.cos(BASE_LAT * Math.PI / 180))) * Math.sin(angle);

  const isDeep = i % 3 === 0;
  const hasKopili = i % 4 !== 0;
  const totalDepth = isDeep ? 3600 + (i % 8) * 70 : 2500 + (i % 10) * 60;
  const traj: HistoricalWell['trajectory'] = i % 2 === 0 ? 'DIRECTIONAL_S' : (i % 5 === 0 ? 'DIRECTIONAL_J' : 'VERTICAL');

  const shift = ((i * 17) % 80) - 40;
  const wellFormations = STANDARD_FORMATIONS.slice(0, hasKopili ? (isDeep ? 6 : 5) : 3).map(f => ({
    ...f,
    topMD: Math.max(0, f.topMD + shift),
    baseMD: f.baseMD + shift
  }));

  const wellIncidents: IncidentRecord[] = [];
  if (hasKopili && i % 2 === 0) {
    const incDepth = 2930 + (i % 60);
    const incType = i % 5 === 0 ? 'MUD_LOSS' : (i % 7 === 0 ? 'TORQUE_SPIKE' : (i % 11 === 0 ? 'PACK_OFF' : 'STUCK_PIPE'));
    wellIncidents.push({
      id: `INC-W${pad}-01`,
      wellId: `OIL-W${pad}`,
      wellName: `${field.slice(0, 4).toUpperCase()}-${150 + i} (OIL-W${pad})`,
      depthMD: incDepth,
      depthTVD: Math.round(incDepth * 0.98),
      formationCode: 'F_KPL',
      formationName: 'Kopili Shale Formation',
      type: incType,
      severity: i % 3 === 0 ? 'CRITICAL' : 'HIGH',
      nptHours: parseFloat((4.5 + (i % 15) * 1.8).toFixed(1)),
      date: `20${19 + (i % 5)}-0${1 + (i % 9)}-15`,
      summary: `Encountered ${incType.toLowerCase().replace('_', ' ')} incident in Kopili shale at ${incDepth}m.`,
      rootCause: 'Borehole instability, reactive clay swelling and high tectonic stress.',
      telemetrySignature: {
        torqueChangePct: 55 + (i % 35),
        ropChangePct: -(40 + (i % 40)),
        sppChangePct: 20 + (i % 25),
        flowDeltaGpm: incType === 'MUD_LOSS' ? -70 : 0
      },
      mitigations: [
        {
          action: 'Circulation rate increase & wiper reaming',
          successful: true,
          durationHours: 3.5 + (i % 5),
          notes: 'Stabilized hole and retrieved heavy cavings.'
        }
      ],
      sourceDocId: `DOC-W${pad}-DDR-0${20 + (i % 30)}`,
      sourceDocType: 'DDR',
      sourceDocExcerpt: `DDR Report: Rig experienced ${incType} at ${incDepth}m. Circulation restored with adjusted mud parameters.`
    });
  }

  HISTORICAL_WELLS.push({
    id: `OIL-W${pad}`,
    name: `${field.slice(0, 4).toUpperCase()}-${150 + i} (OIL-W${pad})`,
    field: field,
    block: `${field} Block ${((i % 4) + 1)}`,
    rigId: `OIL-Rig-${(i % 15) + 1}`,
    spudYear: 2017 + (i % 7),
    latitude: parseFloat((BASE_LAT + dLat).toFixed(4)),
    longitude: parseFloat((BASE_LON + dLon).toFixed(4)),
    totalDepthMD: totalDepth,
    totalDepthTVD: Math.round(totalDepth * 0.97),
    trajectory: traj,
    maxInclinationDeg: traj === 'VERTICAL' ? 1.5 : 18.0 + (i % 15),
    targetHorizon: hasKopili ? 'Kopili Shales' : 'Tipam Sandstone',
    mudSystem: 'KCL-Polymer Water Based Mud (10.4 ppg)',
    casingProgram: '13-3/8" @ 1050m, 9-5/8" @ 2850m',
    formations: wellFormations,
    incidents: wellIncidents
  });
}

// Canonical Pre-Incident Motifs Discovered from Historical Telemetry
export const INCIDENT_MOTIFS = [
  {
    id: 'MOTIF-A',
    code: 'MOTIF_PACK_OFF_PRECURSOR',
    title: 'Motif A: Mechanical Pack-Off Precursor',
    description: 'Distinctive trio: Progressive torque rise accompanied by sharp ROP decay and upward creep in Standpipe Pressure.',
    signatures: {
      torque: 'RAPID_INCREASE' as const,
      rop: 'STEADY_DECLINE' as const,
      spp: 'GRADUAL_CREEP' as const,
      hookload: 'ERRATIC_OVERPULL' as const
    },
    associatedRisk: 'Severe Annular Pack-off & Stuck Pipe',
    activeMatchPct: 94,
    historicalPrevalenceInBasin: 'Identified in 42 of 48 documented stuck-pipe events in Kopili Shale (87.5% prevalence)',
    leadDistanceWindowM: 'Typically manifests 15m to 40m prior to physical string immobility'
  },
  {
    id: 'MOTIF-B',
    code: 'MOTIF_THIEF_ZONE_LOSS',
    title: 'Motif B: Thief Zone Seepage Precursor',
    description: 'Flow out deficit with standpipe pressure relaxation while drilling through fractured sandstone margins.',
    signatures: {
      torque: 'STABLE' as const,
      rop: 'DRILLING_BREAK' as const,
      spp: 'SHARP_DROP' as const,
      hookload: 'STABLE' as const
    },
    associatedRisk: 'Dynamic Mud Loss & Hydrostatic Loss',
    activeMatchPct: 28,
    historicalPrevalenceInBasin: 'Observed across 31 Tipam & Barail sandstone thief horizons',
    leadDistanceWindowM: 'Immediate within 2m to 5m of fracture penetration'
  },
  {
    id: 'MOTIF-C',
    code: 'MOTIF_OVERPRESSURE_KICK',
    title: 'Motif C: Underbalanced Gas Influx Signature',
    description: 'Drilling break followed by active pit volume gain, connection gas spikes and background gas ramp.',
    signatures: {
      torque: 'ERRATIC' as const,
      rop: 'DRILLING_BREAK' as const,
      spp: 'GRADUAL_CREEP' as const,
      hookload: 'STABLE' as const
    },
    associatedRisk: 'Underbalanced Gas Kick / Well Control Alert',
    activeMatchPct: 14,
    historicalPrevalenceInBasin: 'Observed in 16 deep Disang & lower Kopili overpressure encounters',
    leadDistanceWindowM: '3m to 12m prior to surface pit gain alarm'
  }
];

// Historical Mitigations Analysis & Outcomes for Decision Support
export const HISTORICAL_MITIGATION_EVIDENCE = [
  {
    strategy: 'High-Viscosity Sweeps & Controlled Reaming',
    caseCount: 14,
    successRatePct: 85.7,
    medianNPTHours: 2.8,
    nptInterquartileRange: [1.8, 4.2] as [number, number],
    primaryContext: 'Pre-emptive response when Motif A or early torque cyclicity is observed.',
    historicalCaveats: 'Requires careful annular velocity regulation to prevent surging fractured shale.'
  },
  {
    strategy: 'Immediate Backreaming & Pipe Reciprocation',
    caseCount: 11,
    successRatePct: 72.7,
    medianNPTHours: 3.4,
    nptInterquartileRange: [2.2, 5.8] as [number, number],
    primaryContext: 'Applied upon first 30% torque escalation before full annular bridging.',
    historicalCaveats: 'Risk of mechanical key-seating if drag exceeds 70 klbf overpull.'
  },
  {
    strategy: 'Controlled Mud Weight Ramp (+0.4 to +0.6 ppg)',
    caseCount: 8,
    successRatePct: 87.5,
    medianNPTHours: 4.8,
    nptInterquartileRange: [3.5, 7.2] as [number, number],
    primaryContext: 'Addresses time-dependent mechanical borehole breakout in fissile Kopili.',
    historicalCaveats: 'Must stay strictly below Tipam/Barail fracture gradient (13.5 ppg) to avoid simultaneous loss.'
  },
  {
    strategy: 'Soaking Lubricious Glycol / Oil-Spotted Pill',
    caseCount: 9,
    successRatePct: 66.7,
    medianNPTHours: 14.5,
    nptInterquartileRange: [9.0, 22.0] as [number, number],
    primaryContext: 'Reactive remedial action once drillstring has become mechanically stuck.',
    historicalCaveats: 'High NPT cost; should be avoided by pre-emptive ahead-of-bit intervention.'
  }
];

// Document Ingestion Repository (Samples of WCR, DDR, Mud Logs)
export const INGESTED_DOCUMENTS: IngestedDocument[] = [
  {
    id: 'DOC-W017-DDR-043',
    wellId: 'OIL-W017',
    wellName: 'NHKT-318 (OIL-W017)',
    docType: 'DDR',
    docNumber: 'DDR-043',
    date: '2021-08-14',
    depthStartMD: 2940,
    depthEndMD: 2985,
    formationCode: 'F_KPL',
    title: 'Daily Drilling Report #43 — 8-1/2" Section Drilling into Kopili',
    ocrConfidence: 0.98,
    rawText: `OIL INDIA LIMITED — DRILLING OPERATIONS DIVISION
WELL: NHKT-318 (OIL-W017) | RIG: OIL-Rig-09 | DATE: 14-AUG-2021 | 24-HR REPORT #43
00:00 - 04:00: Drilling 8-1/2" hole from 2940m to 2974m MD. Parameters: WOB 12-14 kN, RPM 115, Flow 620 gpm, SPP 2450 psi.
04:15 - 04:30: At 2974m MD, torque jumped suddenly from 14.2 kNm to 26.8 kNm. ROP plummeted from 16.5 m/h to 3.2 m/h.
04:30 - 05:00: Attempted to pull off bottom. Experienced 80 klbf overpull. Annulus packed off; SPP spiked to 2980 psi. String mechanically stuck at 2974m.
05:00 - 12:00: Activated drilling jar. Jarred downward with 75-80 klbf force. No free movement.
12:00 - 20:00: Mixed and spotted 40 bbl diesel-glycol lubricating pill around BHA. Soaked pill for 6 hours.
20:00 - 24:00: Worked string; freed pipe at 22:30 hrs. Circulated out heavy splintery Kopili shale cavings. Total NPT: 28.5 hrs.`,
    extractedEntities: {
      depths: [2940, 2974, 2985],
      incidents: ['STUCK_PIPE', 'PACK_OFF', 'TORQUE_SPIKE'],
      equipment: ['8-1/2" PDC Bit', 'Drilling Jar', 'BHA Stabilizer'],
      mudParameters: ['10.6 ppg KCL-Glycol', 'SPP 2450 to 2980 psi', 'Flow 620 gpm'],
      actionsTaken: ['Jarred downward 80 klbf', 'Spotted 40 bbl diesel-glycol pill', 'Soaked 6 hrs', 'Freed string at 22:30']
    },
    verified: true
  },
  {
    id: 'DOC-W017-WCR-017',
    wellId: 'OIL-W017',
    wellName: 'NHKT-318 (OIL-W017)',
    docType: 'WCR',
    docNumber: 'WCR-017',
    date: '2021-11-20',
    depthStartMD: 0,
    depthEndMD: 3480,
    formationCode: 'ALL',
    title: 'Well Completion Report — Section 5: Drilling Incidents & Hole Problems',
    ocrConfidence: 0.95,
    rawText: `OIL INDIA LIMITED — GEOLOGICAL & DRILLING SERVICES
WELL COMPLETION REPORT: NHKT-318 (OIL-W017)
5.3 Drilling Incidents Summary:
During the drilling of the 8-1/2" intermediate section, the well intersected the top of Kopili Shale at 2860m MD.
At depth 2985m MD, significant tight hole and string pack-off was recorded. The pipe became stuck due to reactive shale instability and cavings accumulation.
Free point indicated sticking at top stabilizer (2948m). Mitigated by spotting lubricating pill and jarring.
Additionally, at 1680m in Tipam Sand, partial losses of 45 bbl/hr were cured using medium LCM.`,
    extractedEntities: {
      depths: [2860, 2985, 2948, 1680],
      incidents: ['STUCK_PIPE', 'PACK_OFF', 'MUD_LOSS'],
      equipment: ['Top Stabilizer', 'Drillstring'],
      mudParameters: ['10.6 ppg Mud', 'LCM Pill'],
      actionsTaken: ['Free point measurement', 'Spotted lubricating pill', 'Jarring']
    },
    verified: false
  },
  {
    id: 'DOC-W024-DDR-051',
    wellId: 'OIL-W024',
    wellName: 'MRN-184 (OIL-W024)',
    docType: 'DDR',
    docNumber: 'DDR-051',
    date: '2022-11-03',
    depthStartMD: 2980,
    depthEndMD: 3025,
    formationCode: 'F_KPL',
    title: 'Daily Drilling Report #51 — Moran-184 Pack-off at Kopili Interval',
    ocrConfidence: 0.97,
    rawText: `OIL INDIA LIMITED — MORAN ASSET DRILLING OPS
WELL: MRN-184 | RIG: OIL-Rig-04 | DATE: 03-NOV-2022 | REPORT #51
Bit at 3011m MD. While preparing for pipe connection, driller observed torque swing between 10 and 23 kNm.
Pump pressure increased by 450 psi indicating annular restriction. Overpull on elevators reached 270 klbf.
Circulation rate reduced from 610 gpm to 120 gpm due to high SPP (3200 psi).
BHA pack-off confirmed. Spotted 30 bbl high-density inhibitive tandem sweep with 15% glycol.
Pumped at low pressure while slowly working string. Pack-off cleared after 7.2 hours. Resumed drilling with ECD closely monitored.`,
    extractedEntities: {
      depths: [2980, 3011, 3025],
      incidents: ['PACK_OFF', 'TORQUE_SPIKE'],
      equipment: ['BHA Stabilizers', 'Elevators'],
      mudParameters: ['10.8 ppg KCL-PHPA', 'SPP 3200 psi', '15% Glycol Sweep'],
      actionsTaken: ['Spotted 30 bbl tandem sweep', 'Worked string slowly', 'Controlled ECD']
    },
    verified: true
  }
];

// Report Contradiction Dataset: Highlights conflicts between historical records
export const DOCUMENT_CONTRADICTIONS: DocumentContradiction[] = [
  {
    id: 'CONTRAD-001',
    field: 'Incident Depth & Sticking Point for OIL-W017',
    wellId: 'OIL-W017',
    wellName: 'NHKT-318 (OIL-W017)',
    sourceA: {
      docId: 'DOC-W017-DDR-043',
      docNumber: 'DDR-043',
      docType: 'DDR',
      recordedValue: '2974.0 m MD (Bit Depth during pack-off)',
      depthMD: 2974,
      excerpt: '04:15 hrs: At 2974m MD, torque jumped suddenly from 14.2 to 26.8 kNm. String mechanically stuck at 2974m with 80 klbf overpull.',
      authorOrRigOfficer: 'Er. P. K. Hazarika (Rig Superintendent, Rig #09)'
    },
    sourceB: {
      docId: 'DOC-W017-WCR-017',
      docNumber: 'WCR-017',
      docType: 'WCR',
      recordedValue: '2985.0 m MD (Incident interval recorded)',
      depthMD: 2985,
      excerpt: 'Section 5.3: At depth 2985m MD, significant tight hole and string pack-off was recorded. Free point indicated sticking at top stabilizer (2948m).',
      authorOrRigOfficer: 'Geological Services Cell (Post-Well Compilation)'
    },
    varianceDescription: 'DDR-043 records exact bit sticking depth at 2974.0 m MD in shift telemetry log, whereas retrospective WCR-017 summarizes incident depth as 2985.0 m MD (variance of 11.0 m). Real-time mud log corroborates 2974m bit depth with stabilizer hung up at 2948m.',
    status: 'PENDING_REVIEW'
  },
  {
    id: 'CONTRAD-002',
    field: 'Initial Loss Rate & Onset Depth in Tipam for OIL-W017',
    wellId: 'OIL-W017',
    wellName: 'NHKT-318 (OIL-W017)',
    sourceA: {
      docId: 'DOC-W017-DDR-028',
      docNumber: 'DDR-028',
      docType: 'DDR',
      recordedValue: '30 bbl/hr dynamic loss at 1672m MD',
      depthMD: 1672,
      excerpt: 'Experienced 30 bbl/hr pit depletion at 1672m upon penetrating thief sand.',
      authorOrRigOfficer: 'Shift Mud Engineer (OIL-Rig-09)'
    },
    sourceB: {
      docId: 'DOC-W017-WCR-017',
      docNumber: 'WCR-017',
      docType: 'WCR',
      recordedValue: '45 bbl/hr partial loss at 1680m MD',
      depthMD: 1680,
      excerpt: 'Tipam section experienced 45 bbl/hr dynamic loss at 1680m. Mitigated by LCM pill.',
      authorOrRigOfficer: 'Post-Well Drilling Summary'
    },
    varianceDescription: 'Discrepancy of 8m in onset depth and 15 bbl/hr in initial fluid loss rate between daily shift log and compiled post-well report.',
    status: 'PENDING_REVIEW'
  }
];
