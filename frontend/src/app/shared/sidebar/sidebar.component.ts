import { RouterLink } from "@angular/router";
import { FormActionDirective } from "../../core/form-actions.directive";
import { afterNextRender, Component, effect, HostListener, inject, Input, signal } from "@angular/core";
import { ActionFeedback } from "../../core/action-feedback";
import { PageView } from "../../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective],
  selector: "equipment-sidebar",
  templateUrl: "./sidebar.component.html",
  styleUrl: "./sidebar.component.scss",
})
export class SidebarComponent extends PageView {
  @Input({ alias: "activePage" }) active_page = "";

  readonly menuOpen = signal(false);
  readonly links = [
    { href: "/", label: "Επισκόπηση", pages: ["dashboard"] },
    { href: "/equipment", label: "Εξοπλισμός", pages: ["equipment", "equipment_new", "picking_lists"] },
    { href: "/checkout-return", label: "Χρέωση / Επιστροφή", pages: ["checkout"], admin: true },
    { href: "/history/missions", label: "Ιστορικό Κινήσεων", pages: ["history"] },
    { href: "/teams", label: "Πόροι & Σταθμοί", pages: ["teams"] },
    { href: "/categories", label: "Κατηγορίες", pages: ["categories"] },
    { href: "/locations", label: "Θέσεις Αποθήκευσης", pages: ["locations"] },
    { href: "/settings", label: "Ρυθμίσεις", pages: ["settings"], admin: true },
  ];

  readonly toast = signal<{ message: string; type: string } | null>(null);
  readonly toastVisible = signal(false);
  readonly confirmation = inject(ActionFeedback).confirmation;

  get settings() {
    return this.data["settings"];
  }

  constructor() {
    super();
    effect(onCleanup => {
      if (!this.confirmation()) return;
      document.body.classList.add("app-modal-open");
      const focus = setTimeout(() => document.getElementById("appConfirmCancel")?.focus(), 0);
      onCleanup(() => {
        clearTimeout(focus);
        document.body.classList.remove("app-modal-open");
      });
    });
    afterNextRender(() => {
      const stored = Number(localStorage.getItem("equipmentLibraryFontScale"));
      const scale = Number.isFinite(stored) && stored >= 90 && stored <= 150 ? stored : 100;
      document.documentElement.style.setProperty("--app-font-scale", String(scale / 100));

      const url = new URL(location.href);
      const message = url.searchParams.get("toast");
      if (!message) return;
      this.toast.set({ message, type: url.searchParams.get("toast_type") || "success" });
      requestAnimationFrame(() => this.toastVisible.set(true));
      setTimeout(() => this.dismissToast(), 3200);
      url.searchParams.delete("toast");
      url.searchParams.delete("toast_type");
      history.replaceState(history.state, document.title, url);
    });
  }

  dismissToast() {
    this.toastVisible.set(false);
    setTimeout(() => this.toast.set(null), 240);
  }

  @HostListener("document:keydown.escape")
  closeConfirmation() {
    if (!this.confirmation()) return;
    this.confirmation.set(null);
  }

  closeOnBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) this.closeConfirmation();
  }

  confirmSubmission() {
    const pending = this.confirmation();
    if (!pending) return;
    this.closeConfirmation();
    pending.accept();
  }
}
