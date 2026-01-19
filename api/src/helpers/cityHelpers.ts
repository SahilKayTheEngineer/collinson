/**
 * Build full city name from components
 */
export function buildCityFullName(name: string, region?: string, country?: string): string {
  const parts = [name];
  if (region) parts.push(region);
  if (country) parts.push(country);
  return parts.join(', ');
}
