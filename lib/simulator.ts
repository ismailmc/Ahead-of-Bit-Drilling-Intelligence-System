import { ActiveWellTelemetry } from './types';
import { INITIAL_ACTIVE_WELL, STANDARD_FORMATIONS } from './syntheticData';

export interface TelemetryPoint {
  md: number;
  tvd: number;
  rop: number;
  torque: number;
  rpm: number;
  wob: number;
  spp: number;
  flowRate: number;
  mudWeight: number;
  ecd: number;
  hookLoadKlbf: number;
  gasUnits: number;
  status: ActiveWellTelemetry['status'];
}

export function computeTelemetryAtDepth(md: number): TelemetryPoint {
  const roundedMD = parseFloat(md.toFixed(1));
  const tvd = parseFloat((roundedMD * 0.9875).toFixed(1));

  // Base values in Upper Barail Sandstone (2450 - 2915m)
  let rop = 17.8;
  let torque = 12.4;
  let spp = 2340;
  let wob = 118;
  let rpm = 120;
  let flowRate = 640;
  let mudWeight = 10.4;
  let ecd = 10.9;
  let hookLoad = 238;
  let gasUnits = 14;
  let status: ActiveWellTelemetry['status'] = 'DRILLING';

  // Sensor noise / micro-fluctuations (deterministic based on depth to avoid flicker)
  const sinNoise = Math.sin(roundedMD * 14.2) * 0.3;
  const cosNoise = Math.cos(roundedMD * 9.7) * 0.25;

  if (roundedMD < 2915) {
    // Normal Upper Barail drilling
    rop = Math.max(15, 17.8 + sinNoise * 1.5);
    torque = Math.max(11.5, 12.4 + cosNoise * 0.8);
    spp = Math.round(2340 + sinNoise * 25);
  } else if (roundedMD >= 2915 && roundedMD < 2945) {
    // Transitioning into Kopili Shale: ROP slows, torque climbs, SPP creeps
    const progress = (roundedMD - 2915) / 30; // 0 to 1
    rop = parseFloat((17.8 - progress * 7.5 + sinNoise * 1.2).toFixed(1)); // 17.8 down to ~10.3
    torque = parseFloat((12.4 + progress * 5.8 + cosNoise * 1.5).toFixed(1)); // 12.4 up to ~18.2
    spp = Math.round(2340 + progress * 190 + sinNoise * 35); // 2340 up to ~2530
    wob = Math.round(118 + progress * 14); // WOB slightly increased by driller attempting to maintain ROP
    hookLoad = Math.round(238 + progress * 22);
    gasUnits = Math.round(14 + progress * 8);
  } else if (roundedMD >= 2945 && roundedMD <= 2980) {
    // Inside critical pack-off / stuck-pipe precursor interval
    const severeProgress = (roundedMD - 2945) / 35;
    rop = parseFloat((10.3 - severeProgress * 6.8 + sinNoise * 0.8).toFixed(1)); // 10.3 down to ~3.5
    torque = parseFloat((18.2 + severeProgress * 6.5 + Math.sin(roundedMD * 20) * 2.8).toFixed(1)); // 18.2 up to 24.7 with high cyclicity
    spp = Math.round(2530 + severeProgress * 320 + sinNoise * 40); // SPP up to 2850
    wob = Math.round(132 - severeProgress * 20); // Driller backing off WOB
    hookLoad = Math.round(260 + severeProgress * 45); // Overpull on elevators
    gasUnits = Math.round(22 + severeProgress * 15);
    if (roundedMD >= 2972 && roundedMD <= 2976) {
      status = 'CRITICAL_HOLD';
    }
  } else {
    // Post-incident recovery or deep Kopili
    rop = 8.5 + sinNoise;
    torque = 16.0 + cosNoise;
    spp = 2500;
  }

  return {
    md: roundedMD,
    tvd,
    rop: parseFloat(rop.toFixed(1)),
    torque: parseFloat(torque.toFixed(1)),
    rpm: Math.round(rpm + cosNoise * 3),
    wob: Math.round(wob),
    spp: Math.round(spp),
    flowRate: Math.round(flowRate + sinNoise * 5),
    mudWeight,
    ecd: parseFloat((mudWeight + (spp > 2500 ? 0.6 : 0.4)).toFixed(2)),
    hookLoadKlbf: Math.round(hookLoad),
    gasUnits: Math.round(gasUnits),
    status
  };
}

export function getFormationForDepth(md: number) {
  for (const form of STANDARD_FORMATIONS) {
    if (md >= form.topMD && md < form.baseMD) {
      return form;
    }
  }
  return STANDARD_FORMATIONS[STANDARD_FORMATIONS.length - 1];
}

export function createActiveWellState(md: number): ActiveWellTelemetry {
  const p = computeTelemetryAtDepth(md);
  const formation = getFormationForDepth(md);

  return {
    wellId: 'OIL-ACTIVE-001',
    wellName: 'NHKT-342/B (Active Rig #14)',
    field: 'Naharkatiya South Block',
    timestamp: new Date().toISOString(),
    md: p.md,
    tvd: p.tvd,
    currentFormation: formation,
    nextFormationTransitionMD: md < 2915 ? 2915.0 : (md < 3420 ? 3420.0 : 4200.0),
    rop: p.rop,
    torque: p.torque,
    rpm: p.rpm,
    wob: p.wob,
    spp: p.spp,
    flowRate: p.flowRate,
    flowOutPct: parseFloat((100 - (p.spp > 2600 ? 6.5 : 0.5)).toFixed(1)),
    mudWeight: p.mudWeight,
    ecd: p.ecd,
    pitVolumeM3: parseFloat((42.8 - (md > 2940 ? 0.4 : 0)).toFixed(1)),
    gasUnits: p.gasUnits,
    hookLoadKlbf: p.hookLoadKlbf,
    status: p.status
  };
}
