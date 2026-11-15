/**
 * AstraFlame Scientific Telemetry Utilities
 * Standardized unit conversions, formatters, and color-scale mappings for microgravity combustion research.
 */

/** Converts kilopascals (kPa) to pounds per square inch (psi) */
export function kpaToPsi(kpa: number): number {
  return Number((kpa * 0.1450377).toFixed(2));
}

/** Converts kilopascals (kPa) to standard atmospheres (atm) */
export function kpaToAtm(kpa: number): number {
  return Number((kpa / 101.325).toFixed(3));
}

/** Converts airflow in cm/s to meters per second (m/s) */
export function cmsToMs(cms: number): number {
  return Number((cms / 100).toFixed(3));
}

/** Converts airflow in cm/s to feet per minute (fpm) */
export function cmsToFpm(cms: number): number {
  return Number((cms * 1.9685).toFixed(1));
}

/** Converts temperature in Kelvin to Celsius (°C) */
export function kelvinToCelsius(k: number): number {
  return Number((k - 273.15).toFixed(2));
}

/** Converts temperature in Celsius to Kelvin (K) */
export function celsiusToKelvin(c: number): number {
  return Number((c + 273.15).toFixed(2));
}

/** Formats pressure with appropriate units */
export function formatPressure(kpa: number, unit: 'kPa' | 'psi' | 'atm' = 'kPa'): string {
  if (unit === 'psi') return `${kpaToPsi(kpa)} psi`;
  if (unit === 'atm') return `${kpaToAtm(kpa)} atm`;
  return `${kpa.toFixed(1)} kPa`;
}

/** Formats duct airflow speed */
export function formatAirflow(cms: number, unit: 'cm/s' | 'm/s' = 'cm/s'): string {
  if (unit === 'm/s') return `${cmsToMs(cms)} m/s`;
  return `${cms.toFixed(1)} cm/s`;
}

/** Formats temperature */
export function formatTemperature(k: number, unit: 'K' | '°C' = 'K'): string {
  if (unit === '°C') return `${kelvinToCelsius(k)} °C`;
  return `${Math.round(k)} K`;
}

/**
 * Returns false-color thermal hex for radiometer and thermocouple heat mapping.
 * Blue-cold -> Cyan -> Amber -> Coral-hot -> Incandescent white.
 */
export function tempToHexColor(kelvin: number): string {
  if (kelvin < 400) return '#38bdf8'; // Ambient / inert
  if (kelvin < 750) return '#14b8a6'; // Incipient reaction
  if (kelvin < 1100) return '#fbbf24'; // Smoldering / lean reaction
  if (kelvin < 1500) return '#f97316'; // Vigorous flame zone
  if (kelvin < 1850) return '#e11d48'; // High radiative emission
  return '#fef08a'; // Incandescent flame core
}

/**
 * Maps radiative heat flux (kW/m²) to visual warning levels.
 */
export function heatFluxToHexColor(fluxKwM2: number): string {
  if (fluxKwM2 < 1.0) return '#14b8a6';
  if (fluxKwM2 < 5.0) return '#fbbf24';
  if (fluxKwM2 < 12.0) return '#f97316';
  return '#e11d48';
}

/**
 * Classifies oxygen enrichment hazard levels for spacecraft atmospheres.
 */
export function oxygenToStatusTone(o2Pct: number): 'low' | 'nominal' | 'elevated' | 'hazardous' {
  if (o2Pct < 15.0) return 'low';
  if (o2Pct <= 21.5) return 'nominal';
  if (o2Pct <= 28.0) return 'elevated';
  return 'hazardous';
}
