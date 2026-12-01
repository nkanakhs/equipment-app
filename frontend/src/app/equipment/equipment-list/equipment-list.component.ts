import { RouterLink } from "@angular/router";
import { QueryFormDirective } from "../../core/form-actions.directive";
import { Component, computed, DestroyRef, HostListener, inject, signal } from "@angular/core";
import { PageView } from "../../core/page-view";
import { EquipmentApi, EquipmentPreview } from "../equipment.api";

@Component({
  imports: [RouterLink, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./equipment-list.component.html",
  styleUrl: "./equipment-list.component.scss",
})
export class EquipmentListComponent extends PageView {
  private readonly equipmentApi = inject(EquipmentApi);
  readonly selectedId = signal<number | null>(null);
  readonly preview = signal<EquipmentPreview | null>(null);
  readonly previewError = signal(false);
  readonly alternative = signal<EquipmentPreview | null>(null);
  readonly photoKind = signal<"equipment" | "location">("equipment");
  readonly photoUrl = computed(() => this.photoKind() === "location"
    ? this.preview()?.location_photo_url
    : this.preview()?.equipment_photo_url);
  readonly photoAlt = computed(() => this.photoKind() === "location"
    ? "Φωτογραφία θέσης αποθήκευσης"
    : this.preview()?.description || "Φωτογραφία εξοπλισμού");
  readonly lightbox = signal(false);
  private previewRequest?: AbortController;
  private alternativeRequest?: AbortController;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => {
      this.previewRequest?.abort();
      this.closeDialogs();
    });
    const initialId = this.data["selected_id"] ?? this.data["equipment"]?.[0]?.id;
    if (initialId != null) void this.selectEquipment(initialId);
  }

  async selectEquipment(id: number, event?: Event) {
    event?.preventDefault();
    this.previewRequest?.abort();
    const request = new AbortController();
    this.previewRequest = request;
    this.selectedId.set(id);
    this.preview.set(null);
    this.previewError.set(false);
    try {
      const item = await this.equipmentApi.loadPreview(id, request.signal);
      if (request.signal.aborted) return;
      this.photoKind.set(item?.equipment_photo_url ? "equipment" : "location");
      this.preview.set(item);
      this.previewError.set(!item);
    } catch {
      if (!request.signal.aborted) this.previewError.set(true);
    }
  }

  async openAlternative(id: number) {
    this.alternativeRequest?.abort();
    const request = new AbortController();
    this.alternativeRequest = request;
    try {
      const item = await this.equipmentApi.loadPreview(id, request.signal);
      if (item && !request.signal.aborted) this.alternative.set(item);
    } catch (error) {
      if (!request.signal.aborted) console.error(error);
    }
  }

  showPhoto() {
    this.lightbox.set(true);
    document.body.classList.add("equipment-photo-open");
  }

  closePhoto(event?: MouseEvent) {
    if (event && event.target !== event.currentTarget) return;
    this.lightbox.set(false);
    document.body.classList.remove("equipment-photo-open");
  }

  closeAlternative(event?: MouseEvent) {
    if (event && event.target !== event.currentTarget) return;
    this.alternativeRequest?.abort();
    this.alternative.set(null);
  }

  @HostListener("document:keydown.escape")
  closeDialogs() {
    this.closePhoto();
    this.closeAlternative();
  }
}
