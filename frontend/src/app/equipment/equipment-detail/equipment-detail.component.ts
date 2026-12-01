import { RouterLink } from "@angular/router";
import { FormActionDirective } from "../../core/form-actions.directive";
import { Component, DestroyRef, HostListener, inject, signal } from "@angular/core";
import { PageView } from "../../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./equipment-detail.component.html",
  styleUrl: "./equipment-detail.component.scss",
})
export class EquipmentDetailComponent extends PageView {
  readonly photo = signal<{ url: string; alt: string } | null>(null);

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.closeLightbox());
  }

  openLightbox(target: EventTarget | null) {
    if (!(target instanceof HTMLImageElement)) return;
    this.photo.set({ url: target.src, alt: target.alt || "Φωτογραφία εξοπλισμού" });
    document.body.classList.add("equipment-photo-open");
  }

  @HostListener("document:keydown.escape")
  closeLightbox(event?: MouseEvent) {
    if (event && event.target !== event.currentTarget) return;
    this.photo.set(null);
    document.body.classList.remove("equipment-photo-open");
  }
}
