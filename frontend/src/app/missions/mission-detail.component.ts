import { RouterLink } from "@angular/router";
import { FormActionDirective, QueryFormDirective } from "../core/form-actions.directive";
import { Component, signal } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./mission-detail.component.html",
})
export class MissionDetailComponent extends PageView {
  readonly today = new Date().toISOString().slice(0, 10);
  readonly selectedEquipment = signal<ReadonlySet<number>>(new Set());

  get equipmentCount(): number {
    return this.data["mission_available_equipment"]?.length ?? 0;
  }

  selectEquipment(id: number, checked: boolean) {
    const selected = new Set(this.selectedEquipment());
    if (checked) selected.add(id);
    else selected.delete(id);
    this.selectedEquipment.set(selected);
  }

  selectAllEquipment(checked: boolean) {
    const available: { id: number }[] = this.data["mission_available_equipment"] ?? [];
    this.selectedEquipment.set(new Set(checked ? available.map(item => item.id) : []));
  }

  get blockedCount() {
    return this.data["mission_picking_items"]?.filter(
      (item: {status: string}) => item.status !== "Διαθέσιμο",
    ).length ?? 0;
  }

  hasAttribute(rows: Record<string, unknown>[], key: string) {
    return rows.some(row => this.truth(row[key]));
  }
}
