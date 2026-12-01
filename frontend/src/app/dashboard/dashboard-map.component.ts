import { RouterLink } from "@angular/router";
import { afterNextRender, Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import { PageView } from "../core/page-view";
import { constrainView, initialView, MapPoint, Mission, project, Station } from "./dashboard-map";

type MapSelection =
  | { kind: "station"; station: Station; missionCount: number }
  | { kind: "mission"; mission: Mission };

interface StationMarker extends MapPoint {
  station: Station;
  missionCount: number;
  cssClass: string;
}

@Component({
  imports: [RouterLink],
  selector: "equipment-dashboard-map",
  templateUrl: "./dashboard-map.component.html",
  styles: [":host { display: contents; }"],
})
export class DashboardMapComponent extends PageView {
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>("mapSvg");
  private readonly view = signal(initialView);
  private pointer: { id: number; x: number; y: number } | null = null;
  readonly dragging = signal(false);
  readonly selected = signal<MapSelection | null>(null);
  readonly headquarters = signal<(MapPoint & { name: string }) | null>(null);
  readonly markers = signal<StationMarker[]>([]);
  readonly routes = signal<{ mission: Mission; path: string }[]>([]);
  readonly viewBox = computed(() => {
    const { x, y, size } = this.view();
    return `${x} ${y} ${size} ${size}`;
  });

  constructor() {
    super();
    afterNextRender(() => this.positionMarkers());
  }

  selectStation(marker: StationMarker) {
    this.selected.set({ kind: "station", station: marker.station, missionCount: marker.missionCount });
  }

  selectMission(mission: Mission) {
    this.selected.set({ kind: "mission", mission });
  }

  wheel(event: WheelEvent) {
    event.preventDefault();
    const viewport = this.svg().nativeElement.getBoundingClientRect();
    const { x, y, size } = this.view();
    const nextSize = size * (event.deltaY < 0 ? 0.86 : 1.16);
    const dx = (event.clientX - viewport.left) / viewport.width * (size - nextSize);
    const dy = (event.clientY - viewport.top) / viewport.height * (size - nextSize);
    this.view.set(constrainView(x + dx, y + dy, nextSize));
  }

  pointerStart(event: PointerEvent) {
    if (event.button !== 0 || this.pointer) return;
    this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  pointerMove(event: PointerEvent) {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const svg = this.svg().nativeElement;
    if (!this.dragging()) {
      if (!event.buttons || Math.hypot(dx, dy) < 5) return;
      this.dragging.set(true);
      svg.setPointerCapture(event.pointerId);
    }
    const { x, y, size } = this.view();
    const { width, height } = svg.getBoundingClientRect();
    this.view.set(constrainView(x - dx / width * size, y - dy / height * size, size));
    this.pointer = { ...pointer, x: event.clientX, y: event.clientY };
  }

  pointerEnd(event: PointerEvent) {
    if (this.pointer?.id !== event.pointerId) return;
    this.pointer = null;
    this.dragging.set(false);
    const svg = this.svg().nativeElement;
    if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
  }

  pointerLeave(event: PointerEvent) {
    if (!this.dragging()) this.pointerEnd(event);
  }

  reset() {
    this.view.set(initialView);
  }

  private positionMarkers() {
    const paths = [...this.svg().nativeElement.querySelectorAll<SVGGeometryElement>(".mission-map-vector-region")];
    const location = this.data["headquarters"];
    const missions = this.missions.filter(mission => Number.isFinite(mission.lat) && Number.isFinite(mission.lon));
    if (location?.headquarters_latitude != null && location.headquarters_longitude != null) {
      const hq = project(Number(location.headquarters_latitude), Number(location.headquarters_longitude), paths);
      this.headquarters.set({ ...hq, name: location.headquarters_name || "Έδρα ΤΕΜ-ΘΗΣ" });
      this.routes.set(missions.map((mission, index) => {
        const point = project(mission.lat, mission.lon, paths);
        const midX = (hq.x + point.x) / 2;
        const midY = (hq.y + point.y) / 2 - (48 + (index % 3) * 18);
        return { mission, path: `M ${hq.x} ${hq.y} Q ${midX} ${midY} ${point.x} ${point.y}` };
      }));
    }
    this.markers.set(this.stations.map(station => {
      const missionCount = missions.filter(mission =>
        Math.abs(mission.lat - station.lat) < .01 && Math.abs(mission.lon - station.lon) < .01,
      ).length;
      const category = station.category?.trim().toUpperCase();
      const energy = station.energy?.trim().toLowerCase();
      const type = category === "ΥΗΣ" ? "hydro"
        : category === "ΑΗΣ" && energy?.includes("φυσικό αέριο") ? "gas" : "other";
      return {
        ...project(station.lat, station.lon, paths),
        station,
        missionCount,
        cssClass: (missionCount ? "mission-map-active-station" : "mission-map-station-dot") + " mission-map-station-" + type,
      };
    }));
  }

  private get stations(): Station[] {
    return this.data["map_destinations"].map((station: Record<string, any>) => ({
      id: station["id"],
      code: station["station_code"],
      name: station["name"],
      category: station["category"],
      energy: station["energy_source"],
      area: station["area_system"],
      address: station["address"],
      accuracy: station["coordinate_accuracy"],
      status: station["operational_status"],
      verified: station["is_location_verified"] === 1,
      lat: Number(station["latitude"]),
      lon: Number(station["longitude"]),
    }));
  }

  private get missions(): Mission[] {
    return this.data["active_map_missions"].map((mission: Record<string, any>) => ({
      id: mission["id"],
      code: mission["mission_code"] || "MISSION-" + mission["id"],
      destination: mission["destination"],
      team: mission["team_name"],
      departure: mission["departure_date"],
      vehicle: mission["vehicle"],
      plate: mission["license_plate"],
      count: mission["equipment_count"],
      lat: Number(mission["latitude"] ?? Number.NaN),
      lon: Number(mission["longitude"] ?? Number.NaN),
    }));
  }
}
