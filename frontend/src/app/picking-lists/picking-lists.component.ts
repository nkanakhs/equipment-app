import { RouterLink } from "@angular/router";
import { FormActionDirective, QueryFormDirective } from "../core/form-actions.directive";
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { PickingAlternative, PickingListsApi } from "./picking-lists.api";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./picking-lists.component.html",
})
export class PickingListsComponent extends PageView {
  private readonly api = inject(PickingListsApi);
  private readonly navigation = inject(Router);
  pendingItem: number | null = null;
  message = "";
  alternative: PickingAlternative | null = null;

  async add(equipmentId: number, useAlternative = false) {
    if (this.pendingItem !== null) return;
    this.pendingItem = equipmentId;
    const listId = this.data["selected"].id as number;
    try {
      const result = await this.api.addItem(listId, equipmentId);
      if (result.ok) {
        const params = new URLSearchParams({ list_id: String(listId) });
        if (result.message && !useAlternative) params.set("toast", result.message);
        await this.navigation.navigateByUrl("/picking-lists?" + params);
        return;
      }
      this.message = result.message || result.detail || "Το υλικό δεν είναι διαθέσιμο.";
      this.alternative = result.alternative ?? null;
    } catch {
      this.message = "Η σύνδεση με την εφαρμογή απέτυχε.";
      this.alternative = null;
    } finally {
      this.pendingItem = null;
    }
  }

  closeAvailability() {
    this.message = "";
    this.alternative = null;
  }
}
