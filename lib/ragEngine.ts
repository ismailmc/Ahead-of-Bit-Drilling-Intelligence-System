import { HISTORICAL_WELLS, INGESTED_DOCUMENTS, HISTORICAL_MITIGATION_EVIDENCE } from './syntheticData';

export interface RAGQueryResult {
  query: string;
  directAnswer: string;
  referencedWells: {
    wellId: string;
    wellName: string;
    similarity: number;
    depthMD: number;
    formation: string;
    incidentType: string;
    nptHours: number;
  }[];
  depthInterval: [number, number];
  primaryMitigation: string;
  historicalSuccessRate: number;
  medianNPTHours: number;
  sourceDocuments: {
    docId: string;
    docNumber: string;
    docType: string;
    wellName: string;
    excerpt: string;
    relevanceScore: number;
  }[];
  confidenceRating: 'HIGH' | 'MODERATE' | 'LOW';
  confidenceScorePct: number;
  institutionalNotes: string;
}

export function queryInstitutionalMemory(rawQuery: string): RAGQueryResult {
  const query = rawQuery.toLowerCase();

  if (query.includes('w017') || query.includes('2970') || query.includes('2974')) {
    return {
      query: rawQuery,
      directAnswer: 'OIL-W017 (NHKT-318) experienced a critical mechanical stuck-pipe incident at 2974.0 m MD (59 m into Kopili Shale) on 14-Aug-2021. Torque escalated from 14.2 to 26.8 kNm followed by complete annular pack-off and 80 klbf overpull. Downward jarring was ineffective. The string was successfully released after spotting a 40 bbl diesel-glycol lubricating pill with a 6-hour soak and restarting circulation at reduced rate (420 gpm). Total NPT was 28.5 hours.',
      referencedWells: [
        {
          wellId: 'OIL-W017',
          wellName: 'NHKT-318 (OIL-W017)',
          similarity: 92,
          depthMD: 2974,
          formation: 'Kopili Shale Formation',
          incidentType: 'STUCK_PIPE',
          nptHours: 28.5
        },
        {
          wellId: 'OIL-W031',
          wellName: 'NHKT-329 (OIL-W031)',
          similarity: 81,
          depthMD: 2958,
          formation: 'Kopili Shale Formation',
          incidentType: 'TORQUE_SPIKE',
          nptHours: 8.5
        }
      ],
      depthInterval: [2940, 2985],
      primaryMitigation: 'Diesel-glycol lubricious pill (40 bbl soak for 6 hrs) followed by controlled downward jarring.',
      historicalSuccessRate: 77.8,
      medianNPTHours: 14.5,
      sourceDocuments: [
        {
          docId: 'DOC-W017-DDR-043',
          docNumber: 'DDR-043',
          docType: 'Daily Drilling Report',
          wellName: 'NHKT-318 (OIL-W017)',
          excerpt: '04:15 hrs: At 2974m MD, torque jumped suddenly from 14.2 to 26.8 kNm. Annulus packed off; SPP spiked to 2980 psi. String mechanically stuck. Spotted 40 bbl diesel-glycol pill; freed pipe at 22:30 hrs.',
          relevanceScore: 98
        },
        {
          docId: 'DOC-W017-WCR-017',
          docNumber: 'WCR-017',
          docType: 'Well Completion Report',
          wellName: 'NHKT-318 (OIL-W017)',
          excerpt: 'Section 5.3: At depth 2985m MD, significant tight hole and string pack-off was recorded. Free point indicated sticking at top stabilizer (2948m). Mitigated by spotting lubricating pill and jarring.',
          relevanceScore: 91
        }
      ],
      confidenceRating: 'HIGH',
      confidenceScorePct: 96,
      institutionalNotes: 'Note: Document contradiction exists between DDR-043 (2974m) and WCR-017 (2985m) regarding exact sticking point. Telemetry and mud logging logs support 2974m bit depth.'
    };
  }

  if (query.includes('stuck') || query.includes('kopili') || query.includes('formation b') || query.includes('pack-off')) {
    return {
      query: rawQuery,
      directAnswer: 'Historical analysis identifies 48 recorded stuck-pipe and annular pack-off incidents across the Kopili Shale formation in the Naharkatiya and Moran fields. In 87.5% of cases (42 wells), incidents were preceded by Motif A: a progressive torque rise (>35% above baseline), ROP decline (>40%), and standpipe pressure creep (+150 to +300 psi) occurring 15–40m before physical sticking. The critical depth window is concentrated 35–75m below the Barail-Kopili contact.',
      referencedWells: [
        { wellId: 'OIL-W017', wellName: 'NHKT-318 (OIL-W017)', similarity: 92, depthMD: 2974, formation: 'Kopili Shale Formation', incidentType: 'STUCK_PIPE', nptHours: 28.5 },
        { wellId: 'OIL-W024', wellName: 'MRN-184 (OIL-W024)', similarity: 88, depthMD: 3011, formation: 'Kopili Shale Formation', incidentType: 'PACK_OFF', nptHours: 14.8 },
        { wellId: 'OIL-W031', wellName: 'NHKT-329 (OIL-W031)', similarity: 81, depthMD: 2958, formation: 'Kopili Shale Formation', incidentType: 'TORQUE_SPIKE', nptHours: 8.5 },
        { wellId: 'OIL-W052', wellName: 'BGJ-028 (OIL-W052)', similarity: 79, depthMD: 2982, formation: 'Kopili Shale Formation', incidentType: 'STUCK_PIPE', nptHours: 36.0 },
        { wellId: 'OIL-W067', wellName: 'DKM-044 (OIL-W067)', similarity: 76, depthMD: 2965, formation: 'Kopili Shale Formation', incidentType: 'PACK_OFF', nptHours: 11.0 }
      ],
      depthInterval: [2920, 3050],
      primaryMitigation: 'Pre-emptive high-viscosity sweeps and controlled backreaming before torque exceeds 20 kNm; mud weight adjustment to 10.8–11.0 ppg.',
      historicalSuccessRate: 85.7,
      medianNPTHours: 3.4,
      sourceDocuments: [
        {
          docId: 'DOC-W017-DDR-043',
          docNumber: 'DDR-043',
          docType: 'Daily Drilling Report',
          wellName: 'NHKT-318 (OIL-W017)',
          excerpt: 'Torque jumped to 26.8 kNm at 2974m. Severe fissile Kopili cavings bridged BHA. Jarred and spotted lubricating pill.',
          relevanceScore: 95
        },
        {
          docId: 'DOC-W024-DDR-051',
          docNumber: 'DDR-051',
          docType: 'Daily Drilling Report',
          wellName: 'MRN-184 (OIL-W024)',
          excerpt: 'Observed severe cyclic torque swings followed by standpipe pressure rising 450 psi. String hung up on connection at 3011m.',
          relevanceScore: 92
        }
      ],
      confidenceRating: 'HIGH',
      confidenceScorePct: 94,
      institutionalNotes: 'Historical institutional evidence demonstrates that early backreaming upon initial torque cyclicity yields a 4.2x reduction in NPT compared to post-sticking jarring.'
    };
  }

  if (query.includes('loss') || query.includes('transition') || query.includes('seepage')) {
    return {
      query: rawQuery,
      directAnswer: 'Mud loss incidents within 100m of formation transitions in Upper Assam are predominantly observed at the Tipam Sandstone base (permeable unconsolidated sands) and fractured Barail boundaries. Historical records show 18 seepage events (<30 bbl/hr) and 6 dynamic loss events (>50 bbl/hr). 82% of losses were successfully arrested using medium-coarse calcium carbonate LCM pills (25–40 ppb) without requiring cement plugs.',
      referencedWells: [
        { wellId: 'OIL-W017', wellName: 'NHKT-318 (OIL-W017)', similarity: 92, depthMD: 1680, formation: 'Tipam Sandstone Group', incidentType: 'MUD_LOSS', nptHours: 6.2 },
        { wellId: 'OIL-W004', wellName: 'NHKT-295 (OIL-W004)', similarity: 41, depthMD: 1420, formation: 'Tipam Sandstone Group', incidentType: 'MUD_LOSS', nptHours: 2.5 }
      ],
      depthInterval: [1400, 1920],
      primaryMitigation: 'Medium-coarse nut-plug/calcium carbonate LCM pill (25-35 bbl) with reduced ECD pump rates.',
      historicalSuccessRate: 88.9,
      medianNPTHours: 3.1,
      sourceDocuments: [
        {
          docId: 'DOC-W017-WCR-017',
          docNumber: 'WCR-017',
          docType: 'Well Completion Report',
          wellName: 'NHKT-318 (OIL-W017)',
          excerpt: 'Tipam section experienced 45 bbl/hr dynamic loss at 1680m. Mitigated by pumping 25 bbl medium nut-plug LCM pill.',
          relevanceScore: 89
        }
      ],
      confidenceRating: 'HIGH',
      confidenceScorePct: 88,
      institutionalNotes: 'Caution: In wells transitioning directly from Barail to Kopili, mud weight must not be excessively elevated to avoid fracturing the depleted Upper Barail sands.'
    };
  }

  // Default Fallback Query Handling
  return {
    query: rawQuery,
    directAnswer: `Analysis of institutional drilling records for query "${rawQuery}": Historical offset wells in the Naharkatiya and Moran fields indicate significant operational sensitivity in the 2850–3100m interval. Key risks identified across 12 analogous wells include hole enlargement, tight spots during trips, and pack-off tendencies in reactive shales. Mitigations emphasizing hole cleaning and rheology control demonstrated highest recovery rates.`,
    referencedWells: [
      { wellId: 'OIL-W017', wellName: 'NHKT-318 (OIL-W017)', similarity: 92, depthMD: 2974, formation: 'Kopili Shale Formation', incidentType: 'STUCK_PIPE', nptHours: 28.5 },
      { wellId: 'OIL-W024', wellName: 'MRN-184 (OIL-W024)', similarity: 88, depthMD: 3011, formation: 'Kopili Shale Formation', incidentType: 'PACK_OFF', nptHours: 14.8 },
      { wellId: 'OIL-W031', wellName: 'NHKT-329 (OIL-W031)', similarity: 81, depthMD: 2958, formation: 'Kopili Shale Formation', incidentType: 'TORQUE_SPIKE', nptHours: 8.5 }
    ],
    depthInterval: [2850, 3100],
    primaryMitigation: 'Maintain 650+ gpm annular velocity and circulate high-vis sweeps every 30m.',
    historicalSuccessRate: 83.3,
    medianNPTHours: 3.5,
    sourceDocuments: [
      {
        docId: 'DOC-W017-DDR-043',
        docNumber: 'DDR-043',
        docType: 'Daily Drilling Report',
        wellName: 'NHKT-318 (OIL-W017)',
        excerpt: 'DDR records show string sticking occurred at 2974m MD during Kopili shale entry.',
        relevanceScore: 85
      }
    ],
    confidenceRating: 'MODERATE',
    confidenceScorePct: 82,
    institutionalNotes: 'Evidence grounded in Oil India institutional archives covering 80 offset wells across Upper Assam basin.'
  };
}
