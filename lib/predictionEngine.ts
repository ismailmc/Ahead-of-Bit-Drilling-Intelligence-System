import { ActiveWellTelemetry, RiskForecastItem, RiskHorizon, ShapContribution, EventChainStage } from './types';
import { rankAnalogousWells } from './similarityEngine';
import { HISTORICAL_WELLS } from './syntheticData';

export function calculateAheadOfBitForecast(
  activeWell: ActiveWellTelemetry,
  horizon: RiskHorizon = 'NEXT_100M'
): {
  horizon: RiskHorizon;
  criticalWindow: [number, number];
  primaryRisk: RiskForecastItem;
  allRisks: RiskForecastItem[];
  shapContributions: ShapContribution[];
  eventChain: EventChainStage[];
  analogousEvidenceCount: number;
} {
  const currentMD = activeWell.md;
  const horizonMeters = horizon === 'NEXT_50M' ? 50 : (horizon === 'NEXT_100M' ? 100 : 200);
  const targetEndMD = currentMD + horizonMeters;

  // Key geological boundary: Kopili transition at 2915m
  const transitionDepth = activeWell.nextFormationTransitionMD; // 2915m
  const distToTransition = transitionDepth - currentMD;
  const isPastTransition = currentMD >= transitionDepth;

  // Evaluate risk level based on depth progression
  // Low at 2860m, ramping as transition approaches at 2912-2915m, peaking in 2950-2990m zone
  let stuckPipeProb = 18;
  let stuckPipeLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  let torqueSpikeProb = 22;
  let torqueSpikeLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  let mudLossProb = 35;
  let mudLossLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'MODERATE';
  let kickProb = 8;
  let kickLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  let overpressureProb = 12;
  let overpressureLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  let cementingProb = 10;
  let cementingLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';

  if (currentMD >= 2910 && currentMD < 2940) {
    // Transition approach & entry
    stuckPipeProb = 78;
    stuckPipeLevel = 'HIGH';
    torqueSpikeProb = 84;
    torqueSpikeLevel = 'HIGH';
    mudLossProb = 48;
    mudLossLevel = 'MODERATE';
    overpressureProb = 32;
    overpressureLevel = 'MODERATE';
  } else if (currentMD >= 2940 && currentMD <= 3000) {
    // Inside critical stuck pipe zone
    stuckPipeProb = 92;
    stuckPipeLevel = 'CRITICAL';
    torqueSpikeProb = 89;
    torqueSpikeLevel = 'CRITICAL';
    mudLossProb = 42;
    mudLossLevel = 'MODERATE';
    overpressureProb = 45;
    overpressureLevel = 'MODERATE';
  } else if (currentMD > 3000) {
    stuckPipeProb = 62;
    stuckPipeLevel = 'HIGH';
    torqueSpikeProb = 58;
    torqueSpikeLevel = 'MODERATE';
    overpressureProb = 65;
    overpressureLevel = 'HIGH';
  }

  // Calculate critical window ahead of bit
  const criticalStartMD = Math.max(currentMD + 15, 2950);
  const criticalEndMD = Math.min(targetEndMD + 40, 2990);
  const criticalWindow: [number, number] = [criticalStartMD, Math.max(criticalStartMD + 35, criticalEndMD)];

  // All risk items
  const allRisks: RiskForecastItem[] = [
    {
      type: 'STUCK_PIPE',
      label: 'Stuck Pipe / Mechanical Pack-Off',
      level: stuckPipeLevel,
      probabilityPct: stuckPipeProb,
      leadDistanceM: Math.max(10, Math.round(criticalStartMD - currentMD)),
      criticalInterval: criticalWindow,
      confidence: 'HIGH',
      analogousWellCount: 5,
      strongestEvidenceWellId: 'OIL-W017',
      strongestEvidenceWellName: 'NHKT-318 (OIL-W017)',
      historicalIncidentDepthMD: 2974,
      medianNPTHours: 4.8,
      nptRangeHours: [3.1, 7.0],
      primaryMechanism: 'Reactive smectite-illite shale sloughing causing annular bridging at BHA stabilizers.'
    },
    {
      type: 'TORQUE_SPIKE',
      label: 'Erratic Torque Spikes & Drag',
      level: torqueSpikeLevel,
      probabilityPct: torqueSpikeProb,
      leadDistanceM: Math.max(5, Math.round(criticalStartMD - currentMD - 10)),
      criticalInterval: [criticalStartMD - 10, criticalEndMD - 15],
      confidence: 'HIGH',
      analogousWellCount: 7,
      strongestEvidenceWellId: 'OIL-W031',
      strongestEvidenceWellName: 'NHKT-329 (OIL-W031)',
      historicalIncidentDepthMD: 2958,
      medianNPTHours: 3.2,
      nptRangeHours: [1.8, 4.5],
      primaryMechanism: 'Borehole enlargement & ledge wedging against PDC cutter faces.'
    },
    {
      type: 'MUD_LOSS',
      label: 'Dynamic Mud Loss / Seepage',
      level: mudLossLevel,
      probabilityPct: mudLossProb,
      leadDistanceM: 25,
      criticalInterval: [currentMD + 20, currentMD + 70],
      confidence: 'MODERATE',
      analogousWellCount: 3,
      strongestEvidenceWellId: 'OIL-W017',
      strongestEvidenceWellName: 'NHKT-318 (OIL-W017)',
      historicalIncidentDepthMD: 1680,
      medianNPTHours: 2.1,
      nptRangeHours: [1.2, 3.8],
      primaryMechanism: 'Micro-fractures along tectonic fault block boundaries.'
    },
    {
      type: 'OVERPRESSURE',
      label: 'Formation Overpressure Ramp',
      level: overpressureLevel,
      probabilityPct: overpressureProb,
      leadDistanceM: 60,
      criticalInterval: [2980, 3050],
      confidence: 'MODERATE',
      analogousWellCount: 4,
      strongestEvidenceWellId: 'OIL-W052',
      strongestEvidenceWellName: 'BGJ-028 (OIL-W052)',
      historicalIncidentDepthMD: 2982,
      medianNPTHours: 6.5,
      nptRangeHours: [4.0, 11.2],
      primaryMechanism: 'Under-compaction pore pressure ramp transitioning from 10.4 to 11.2 ppg equivalent.'
    },
    {
      type: 'KICK',
      label: 'Gas Influx / Kick Alert',
      level: kickLevel,
      probabilityPct: kickProb,
      leadDistanceM: 85,
      criticalInterval: [3020, 3100],
      confidence: 'LOW',
      analogousWellCount: 2,
      strongestEvidenceWellId: 'OIL-W078',
      strongestEvidenceWellName: 'PND-089 (OIL-W078)',
      historicalIncidentDepthMD: 3520,
      medianNPTHours: 18.0,
      nptRangeHours: [12.0, 28.0],
      primaryMechanism: 'Entrained gas influx from lenticular carbonaceous stringers.'
    },
    {
      type: 'CEMENTING_FAIL',
      label: 'Liner / Casing Cementing Risk',
      level: cementingLevel,
      probabilityPct: cementingProb,
      leadDistanceM: 120,
      criticalInterval: [3050, 3150],
      confidence: 'LOW',
      analogousWellCount: 2,
      strongestEvidenceWellId: 'OIL-W024',
      strongestEvidenceWellName: 'MRN-184 (OIL-W024)',
      historicalIncidentDepthMD: 3100,
      medianNPTHours: 12.4,
      nptRangeHours: [8.0, 16.5],
      primaryMechanism: 'Enlarged washouts hindering uniform slurry placement.'
    }
  ];

  // SHAP Feature Contributions for Stuck Pipe Alert
  // Realistic contribution values explaining "Why This Alert?"
  const shapContributions: ShapContribution[] = [
    {
      featureName: 'analogous_offset_clustering',
      label: 'Historical Offset-Well Incident Cluster',
      observedValue: '5 comparable wells (W017, W024, W031, W052, W067) experienced stuck pipe/pack-off within 2950-2990m interval',
      baselineValue: '0.4 incidents / 100m basin baseline',
      attributionScore: 0.34,
      impact: 'INCREASES_RISK',
      significance: 'HIGH',
      explanation: 'Extremely high empirical incident concentration in stratigraphically equivalent horizon across Naharkatiya & Moran blocks.'
    },
    {
      featureName: 'formation_transition_proximity',
      label: 'Kopili Shale Transition Boundary',
      observedValue: `${distToTransition > 0 ? `${distToTransition.toFixed(1)} m above boundary` : `${Math.abs(distToTransition).toFixed(1)} m into Kopili`}`,
      baselineValue: '> 100 m from tectonic formation contacts',
      attributionScore: 0.28,
      impact: 'INCREASES_RISK',
      significance: 'HIGH',
      explanation: 'Borehole stress concentration and reactive smectite-illite shale exposure peak within 50m of the Barail-Kopili contact.'
    },
    {
      featureName: 'torque_trend_derivative',
      label: 'Torque Escalation & Cyclicity',
      observedValue: `${activeWell.torque.toFixed(1)} kNm (+${((activeWell.torque - 12.4) / 12.4 * 100).toFixed(0)}% from baseline)`,
      baselineValue: '12.0 - 13.5 kNm smooth rotation',
      attributionScore: 0.22,
      impact: 'INCREASES_RISK',
      significance: 'HIGH',
      explanation: 'Active torque derivative exhibits upward convex ramp matching canonical pre-pack-off telemetry signature.'
    },
    {
      featureName: 'rop_decay_rate',
      label: 'Rate of Penetration (ROP) Decay',
      observedValue: `${activeWell.rop.toFixed(1)} m/h (decay from 17.8 m/h)`,
      baselineValue: '16.0 - 20.0 m/h steady drilling',
      attributionScore: 0.14,
      impact: 'INCREASES_RISK',
      significance: 'MEDIUM',
      explanation: 'ROP suppression without intentional WOB reduction indicates cutter balling or tight hole friction.'
    },
    {
      featureName: 'standpipe_pressure_drift',
      label: 'Standpipe Pressure (SPP) Creep',
      observedValue: `${activeWell.spp} psi (+${activeWell.spp - 2340} psi)`,
      baselineValue: '2300 - 2380 psi stable hydraulics',
      attributionScore: 0.08,
      impact: 'INCREASES_RISK',
      significance: 'LOW',
      explanation: 'Gradual upward hydraulic pressure drift reflects annular cuttings accumulation and restricted flow clearance.'
    },
    {
      featureName: 'mud_inhibitor_chemistry',
      label: 'KCL-Glycol Mud Inhibition',
      observedValue: '10.4 ppg KCL mud active',
      baselineValue: '10.8 ppg required for Kopili pore pressure',
      attributionScore: 0.06,
      impact: 'INCREASES_RISK',
      significance: 'LOW',
      explanation: 'Current mud weight of 10.4 ppg is marginally below the 10.8-11.1 ppg recommended for fissile Kopili shale stability.'
    }
  ];

  // Event Chain Operational Trace
  // 1. Formation Horizon Transition -> 2. ROP Decline -> 3. Torque Increase -> 4. SPP Creep -> 5. Pack-off -> 6. Stuck Pipe
  const eventChain: EventChainStage[] = [
    {
      id: 'EC-1',
      stageName: 'Formation Horizon Transition (2915m MD)',
      status: currentMD >= 2915 ? 'OBSERVED' : (currentMD >= 2895 ? 'DEVELOPING' : 'PREDICTED'),
      observedDepthMD: currentMD >= 2915 ? 2915 : undefined,
      telemetryEvidence: currentMD >= 2915 ? 'Lithology change: Sandy siltstone transitioned to fissile Kopili dark shale' : 'Gamma Ray & Mud log indicate Barail-Kopili contact at 2915m MD',
      order: 1
    },
    {
      id: 'EC-2',
      stageName: 'Rate of Penetration (ROP) Decline',
      status: currentMD >= 2920 ? 'OBSERVED' : (currentMD >= 2910 ? 'DEVELOPING' : 'PREDICTED'),
      observedDepthMD: currentMD >= 2920 ? 2922 : undefined,
      telemetryEvidence: currentMD >= 2920 ? `ROP dropped from 17.8 to ${activeWell.rop.toFixed(1)} m/h despite constant WOB` : 'Expected ROP drop upon entering dense indurated shale facies',
      order: 2
    },
    {
      id: 'EC-3',
      stageName: 'Torque Cyclicity & Rapid Escalation',
      status: currentMD >= 2925 ? 'OBSERVED' : (currentMD >= 2915 ? 'DEVELOPING' : 'PREDICTED'),
      observedDepthMD: currentMD >= 2925 ? 2928 : undefined,
      telemetryEvidence: currentMD >= 2925 ? `Torque climbed to ${activeWell.torque.toFixed(1)} kNm with ±3.5 kNm cyclic oscillations` : 'Anticipated drag increase as shale cavings enter annulus',
      order: 3
    },
    {
      id: 'EC-4',
      stageName: 'Standpipe Pressure (SPP) Creep',
      status: currentMD >= 2938 ? 'OBSERVED' : (currentMD >= 2922 ? 'DEVELOPING' : 'PREDICTED'),
      observedDepthMD: currentMD >= 2938 ? 2938 : undefined,
      telemetryEvidence: currentMD >= 2938 ? `SPP elevated by +${activeWell.spp - 2340} psi to ${activeWell.spp} psi at constant 640 gpm` : 'Hydraulic flow restriction across stabilizer flutes developing',
      order: 4
    },
    {
      id: 'EC-5',
      stageName: 'Annular Cavings Pack-Off Pattern',
      status: currentMD >= 2950 ? 'DEVELOPING' : 'PREDICTED',
      observedDepthMD: undefined,
      telemetryEvidence: 'Historical pattern matches Motif A: Cavings bridging annular space above BHA',
      order: 5
    },
    {
      id: 'EC-6',
      stageName: 'Mechanical Stuck-Pipe Event',
      status: 'PREDICTED',
      observedDepthMD: undefined,
      telemetryEvidence: 'Critical window: 2950 - 2990m MD (supported by 5 analogous offset wells)',
      order: 6
    }
  ];

  return {
    horizon,
    criticalWindow,
    primaryRisk: allRisks[0],
    allRisks,
    shapContributions,
    eventChain,
    analogousEvidenceCount: 5
  };
}
