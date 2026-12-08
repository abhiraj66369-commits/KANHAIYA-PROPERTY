/** Applied to the district base rate. The server is the only place that uses
 *  this for the authoritative calculation — the client may reference it for
 *  copy/labels but must never compute fees locally. */
export const PROPERTY_TYPE_RATE_MULTIPLIER: Record<string, number> = {
  RESIDENTIAL: 1,
  FLAT_APARTMENT: 1.1,
  COMMERCIAL: 1.6,
  INDUSTRIAL: 1.4,
  AGRICULTURAL: 0.35,
};
