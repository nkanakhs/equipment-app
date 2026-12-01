export interface Station {
  id: number;
  code?: string;
  name?: string;
  category?: string;
  area?: string;
  address?: string;
  energy?: string;
  status?: string;
  accuracy?: string;
  lat: number;
  lon: number;
  verified: boolean;
}

export interface Mission {
  id: number;
  destination?: string;
  code?: string;
  team?: string;
  departure?: string;
  vehicle?: string;
  plate?: string;
  count?: number;
  lat: number;
  lon: number;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface MapPoint {
  x: number;
  y: number;
}

export function project(lat: number, lon: number, paths: readonly SVGGeometryElement[]) {
    /*
       v1.41:
       1) Project WGS84 lat/lon into the GIS-correct source map.
       2) Apply the calibrated inverse homography that aligns the GIS
          geometry with the approved black/white reference design.
       No PNG coordinates or hand-written station offsets are used.
    */
    const WEST = 19.25, NORTH = 41.95;
    const COS0 = 0.784776370533;
    const SCALE = 139.178082191781;
    const PAD = 42;
    // GIS source map is 1100x1100; registration was solved on 1254x1254.
    const sourceScale = 1254 / 1100;
    const sx = (PAD + (lon - WEST) * COS0 * SCALE) * sourceScale;
    const sy = (PAD + (NORTH - lat) * SCALE) * sourceScale;
    // inverse(ECC homography): GIS source -> approved visual map
    const h11 = 1.04812233, h12 = -0.00789051, h13 = -72.89699218;
    const h21 = -0.00498172, h22 = 1.07200725, h23 = -58.78876166;
    const h31 = -0.00002211, h32 = -0.00000361, h33 = 1.00175850;
    const den = h31 * sx + h32 * sy + h33;
    const x = (h11 * sx + h12 * sy + h13) / den;
    const y = (h21 * sx + h22 * sy + h23) / den;
    return snapToLand({ x, y }, paths);
}

function snapToLand(point: MapPoint, paths: readonly SVGGeometryElement[]): MapPoint {
  if (typeof DOMPoint === "undefined" || !paths.length) return point;
  const onLand = (x: number, y: number) => paths.some(path => path.isPointInFill(new DOMPoint(x, y)));
  if (onLand(point.x, point.y)) return point;

  // Nudge coastal stations off the edge of a land polygon without shifting the map calibration.
  for (let radius = 2; radius <= 18; radius += 2) {
    for (let step = 0; step < 24; step++) {
      const angle = Math.PI * 2 * step / 24;
      const x = point.x + Math.cos(angle) * radius;
      const y = point.y + Math.sin(angle) * radius;
      if (onLand(x, y)) return { x, y };
    }
  }
  return point;
}

export const mapSize = 1254;
export const maxViewSize = mapSize * 1.45;
export const initialView = { x: (mapSize - maxViewSize) / 2, y: (mapSize - maxViewSize) / 2, size: maxViewSize };

export function constrainView(x: number, y: number, size: number) {
  const viewSize = Math.max(mapSize / 5, Math.min(maxViewSize, size));
  const min = initialView.x;
  const max = mapSize - viewSize - min;
  return { x: Math.max(min, Math.min(max, x)), y: Math.max(min, Math.min(max, y)), size: viewSize };
}
