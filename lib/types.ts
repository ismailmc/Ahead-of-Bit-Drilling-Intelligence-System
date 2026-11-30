export type WellTrajectoryType = 'VERTICAL' | 'DIRECTIONAL_S' | 'DIRECTIONAL_J' | 'HORIZONTAL';

export interface FormationHorizon {
  name: string;
  code: string;
  topMD: number; // Measured Depth (m)
  baseMD: number;
  topTVD: number; // True Vertical Depth (m)
  baseTVD: number;
  lithology: string; // e.g. 'Fissile smectite-illite shale', 'Medium coarse sandstone'
  color: string;
  pressureRegime: 'HYDROSTATIC' | 'MILD_OVERPRESSURE' | 'SEVERE_OVERPRESSURE';
  porePressureEcd: number; // ppg equivalent
  fractureGradientEcd: number; // ppg equivalent
  drillabilityRating: 'HIGH' | 'MEDIUM' | 'DIFFICULT' | 'ERRATIC';
  historicalRiskNotes: string;
}

export interface IncidentRecord {
  id: string;
  wellId: string;
  wellName: string;
  depthMD: number;
  depthTVD: number;
  formationCode: string;
  formationName: string;
  type: 'STUCK_PIPE' | 'MUD_LOSS' | 'KICK' | 'TORQUE_SPIKE' | 'OVERPRESSURE' | 'CEMENTING_FAIL' | 'PACK_OFF' | 'TIGHT_HOLE';
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  nptHours: number;
  date: string;
  summary: string;
  rootCause: string;
  telemetrySignature: {
    torqueChangePct: number;
    ropChangePct: number;
    sppChangePct: number;
    flowDeltaGpm: number;
  };
  mitigations: {
    action: string;
    successful: boolean;
    durationHours: number;
    notes: string;
  }[];
  sourceDocId: string;
  sourceDocType: 'WCR' | 'DDR' | 'MUD_LOG' | 'INCIDENT_REPORT';
  sourceDocExcerpt: string;
}

export interface HistoricalWell {
  id: string;
  name: string;
  field: string;
  block: string;
  rigId: string;
  spudYear: number;
  latitude: number;
  longitude: number;
  totalDepthMD: number;
  totalDepthTVD: number;
  trajectory: WellTrajectoryType;
  maxInclinationDeg: number;
  targetHorizon: string;
  formations: FormationHorizon[];
  incidents: IncidentRecord[];
  mudSystem: string; // e.g., 'KCL-Polymer Water Based Mud'
  casingProgram: string; // e.g., '9-5/8" at 2850m, 7" Liner'
}

export interface ActiveWellTelemetry {
  wellId: string;
  wellName: string;
  field: string;
  timestamp: string;
  md: number; // Current Measured Depth (m)
  tvd: number; // Current True Vertical Depth (m)
  currentFormation: FormationHorizon;
  nextFormationName: string;
  nextFormationCode: string;
  nextFormationTransitionMD: number;
  isInsideCriticalWindow: boolean;
  leadDistanceM: number;
  criticalWindowText: string;
  alertOnsetNotice: string;
  rop: number; // Rate of Penetration (m/h)
  torque: number; // Torque (kNm)
  rpm: number; // Rotary Speed (rpm)
  wob: number; // Weight on Bit (kN)
  spp: number; // Standpipe Pressure (psi)
  flowRate: number; // Flow In (gpm)
  flowOutPct: number; // Flow Out (%)
  mudWeight: number; // Active Mud Weight (ppg)
  ecd: number; // Equivalent Circulating Density (ppg)
  pitVolumeM3: number; // Active Pit Volume (m3)
  gasUnits: number; // Total Gas (units)
  hookLoadKlbf: number; // Hookload (klbf)
  status: 'DRILLING' | 'CIRCULATING' | 'REAMING' | 'TRIPPING' | 'CRITICAL_HOLD';
}

export interface CasingSectionData {
  sectionName: string;
  holeSize: string;
  casingSize: string;
  shoeDepthMD: number;
  shoeDepthTVD: number;
  casingWeightLbf: string;
  casingGrade: string;
  topOfCementMD: number;
  slurryType: string;
  formationAtShoe: string;
  cementingRiskLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  historicalLossIncidentsCount: number;
  historicalBondRating: 'EXCELLENT' | 'SATISFACTORY' | 'CHANNELING_NOTED' | 'MICROANNULUS_RISK';
  analogousCaseOutcomes: string;
  nonPrescriptiveMitigationEvidence: string;
}

export interface SimilarityWeights {
  formation: number; // default 0.30
  operational: number; // default 0.25
  depth: number; // default 0.20
  proximity: number; // default 0.15
  trajectory: number; // default 0.10
}

export interface WellSimilarityScore {
  wellId: string;
  wellName: string;
  distanceKm: number;
  overallScore: number; // 0 - 100
  formationScore: number;
  operationalScore: number;
  depthScore: number;
  geographicScore: number;
  trajectoryScore: number;
  matchedIncidentsCount: number;
  highestSeverity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'NONE';
  closestIncidentDepthMD?: number;
  isStrongestAnalogue: boolean;
  geologicalRationale: string;
}

export type RiskHorizon = 'NEXT_50M' | 'NEXT_100M' | 'NEXT_200M';

export interface RiskForecastItem {
  type: 'STUCK_PIPE' | 'MUD_LOSS' | 'TORQUE_SPIKE' | 'KICK' | 'OVERPRESSURE' | 'CEMENTING_FAIL';
  label: string;
  level: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  probabilityPct: number;
  leadDistanceM: number;
  criticalInterval: [number, number]; // [startMD, endMD]
  confidence: 'HIGH' | 'MODERATE' | 'LOW';
  analogousWellCount: number;
  strongestEvidenceWellId: string;
  strongestEvidenceWellName: string;
  historicalIncidentDepthMD: number;
  medianNPTHours: number;
  nptRangeHours: [number, number];
  primaryMechanism: string;
}

export interface ShapContribution {
  featureName: string;
  label: string;
  observedValue: string;
  baselineValue: string;
  attributionScore: number; // -1.0 to +1.0
  impact: 'INCREASES_RISK' | 'DECREASES_RISK' | 'NEUTRAL';
  significance: 'HIGH' | 'MEDIUM' | 'LOW';
  explanation: string;
}

export interface EventChainStage {
  id: string;
  stageName: string;
  status: 'OBSERVED' | 'DEVELOPING' | 'PREDICTED' | 'NOT_ACTIVE';
  observedDepthMD?: number;
  telemetryEvidence: string;
  order: number;
}

export interface IncidentMotif {
  id: string;
  code: string;
  title: string;
  description: string;
  signatures: {
    torque: 'RAPID_INCREASE' | 'CYCLIC_OSCILLATION' | 'STABLE';
    rop: 'STEADY_DECLINE' | 'ERRATIC' | 'DRILLING_BREAK';
    spp: 'GRADUAL_CREEP' | 'SHARP_DROP' | 'STABLE';
    hookload: 'ERRATIC_OVERPULL' | 'STABLE';
  };
  associatedRisk: string;
  activeMatchPct: number;
  historicalPrevalenceInBasin: string;
  leadDistanceWindowM: string;
}

export interface MitigationOutcomeAnalysis {
  strategy: string;
  caseCount: number;
  successRatePct: number;
  medianNPTHours: number;
  nptInterquartileRange: [number, number];
  primaryContext: string;
  historicalCaveats: string;
}

export interface IngestedDocument {
  id: string;
  wellId: string;
  wellName: string;
  docType: 'WCR' | 'DDR' | 'MUD_LOG' | 'INCIDENT_REPORT' | 'COMPLETION_REPORT';
  docNumber: string;
  date: string;
  depthStartMD: number;
  depthEndMD: number;
  formationCode: string;
  title: string;
  rawText: string;
  ocrConfidence: number; // e.g. 0.94
  extractedEntities: {
    depths: number[];
    incidents: string[];
    equipment: string[];
    mudParameters: string[];
    actionsTaken: string[];
  };
  verified: boolean;
}

export interface DocumentContradiction {
  id: string;
  field: string;
  wellId: string;
  wellName: string;
  sourceA: {
    docId: string;
    docNumber: string;
    docType: 'WCR' | 'DDR' | 'MUD_LOG';
    recordedValue: string;
    depthMD: number;
    excerpt: string;
    authorOrRigOfficer: string;
  };
  sourceB: {
    docId: string;
    docNumber: string;
    docType: 'WCR' | 'DDR' | 'MUD_LOG';
    recordedValue: string;
    depthMD: number;
    excerpt: string;
    authorOrRigOfficer: string;
  };
  varianceDescription: string;
  status: 'PENDING_REVIEW' | 'RESOLVED_SOURCE_A' | 'RESOLVED_SOURCE_B' | 'RESOLVED_CUSTOM_NORMALIZATION';
  resolutionComment?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface EngineerFeedbackRecord {
  id: string;
  alertId: string;
  wellId: string;
  currentMD: number;
  predictedRisk: string;
  feedbackCategory: 'CONFIRMED' | 'USEFUL' | 'FALSE_ALARM' | 'NEEDS_REVIEW';
  adjustedSeverity?: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  operationalNote: string;
  engineerBadgeId: string;
  submittedAt: string;
}
