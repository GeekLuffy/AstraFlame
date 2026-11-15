/**
 * AstraFlame Scientific Telemetry Utilities
 * Standardized unit conversions and formatters for microgravity combustion research.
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
  return Number((k - 273.15).toFixed(1));
}

/** Converts temperature in Celsius to Kelvin (K) */
export function celsiusToKelvin(c: number): number {
  return Number((c + 273.15).toFixed(1));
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
