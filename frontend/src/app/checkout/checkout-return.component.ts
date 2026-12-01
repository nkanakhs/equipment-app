import { RouterLink } from "@angular/router";
import { FormActionDirective, QueryFormDirective } from "../core/form-actions.directive";
import { Component, computed, signal } from "@angular/core";
import { PageView } from "../core/page-view";

type CheckoutMode = "missions" | "individual";
const searchFields = [
  "description", "manufacturer", "model", "serial_number", "dei_registry_number",
  "tem_internal_code", "borrower_name", "borrower_unit",
];

@Component({
  imports: [RouterLink, FormActionDirective, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./checkout-return.component.html",
})
export class CheckoutReturnComponent extends PageView {
  readonly mode = signal<CheckoutMode>(this.query("tab") === "individual" ? "individual" : "missions");
  readonly today = new Date().toLocaleDateString("sv-SE");
  readonly plate = signal("");
  readonly activeQuery = signal("");
  readonly visibleLoans = computed(() => {
    const query = this.activeQuery().trim().toLowerCase();
    const loans: Record<string, string | number | null>[] = this.data["active_loans"] ?? [];
    return loans.filter(loan => searchFields.map(key => loan[key] ?? "").join(" ").toLowerCase().includes(query));
  });

  switchMode(mode: CheckoutMode) {
    this.mode.set(mode);
    const url = new URL(location.href);
    url.searchParams.set("tab", mode);
    if (mode === "individual") {
      url.searchParams.delete("mission_id");
      url.searchParams.delete("mission_q");
    }
    history.replaceState({}, "", url);
  }

  clearSearch(input: HTMLInputElement) {
    this.activeQuery.set("");
    input.focus();
  }
}
