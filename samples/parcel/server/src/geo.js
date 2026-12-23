/** Air line between two points [longitude, latitude] in km (haversine). */
export function km([lng1, lat1], [lng2, lat2]) {
  const rad = Math.PI / 180, a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
export const point = (coordinates) => ({ type: "Point", coordinates });

/** 40 taka to start, 12 for each km of road, 15 for each kg above one. Rounded up to 5. */
export function price(from, to, kg) {
  const road = km(from, to) * 1.3;                             // streets are never straight
  return Math.ceil((40 + 12 * road + 15 * Math.max(0, kg - 1)) / 5) * 5;
}
