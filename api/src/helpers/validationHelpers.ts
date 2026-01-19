/**
 * Validate latitude value
 */
export function validateLatitude(latitude: number): void {
  if (latitude < -90 || latitude > 90) {
    throw new Error('Latitude must be between -90 and 90');
  }
}

/**
 * Validate longitude value
 */
export function validateLongitude(longitude: number): void {
  if (longitude < -180 || longitude > 180) {
    throw new Error('Longitude must be between -180 and 180');
  }
}

/**
 * Validate coordinates (both latitude and longitude)
 */
export function validateCoordinates(latitude: number, longitude: number): void {
  validateLatitude(latitude);
  validateLongitude(longitude);
}
