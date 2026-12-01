import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { firstValueFrom } from "rxjs";
import { PageApi } from "../../core/api";
import { PageView } from "../../core/page-view";

type PhotoField = "equipment_photo" | "location_photo";
const requiredText = (control: { value: string }) => control.value.trim() ? null : { required: true };

@Component({
  selector: "equipment-record-form",
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "./equipment-form.component.html",
  styleUrl: "./equipment-form.component.scss",
})
export class EquipmentFormComponent extends PageView {
  private readonly api = inject(PageApi);
  private readonly navigation = inject(Router);
  readonly item = this.data["item"];
  readonly returnPath = this.item ? "/equipment/" + this.item.id : "/equipment";
  readonly action = this.item ? this.returnPath + "/edit" : "/equipment/new";
  readonly statuses = [...new Set([
    "Διαθέσιμο", "Σε Χρήση", "Σε Συντήρηση", "Εκτός Λειτουργίας", this.item?.status,
  ].filter(Boolean))];
  readonly identifiers = [
    { key: "code", label: "Κωδικός", required: true },
    { key: "description", label: "Περιγραφή", required: true },
    { key: "manufacturer", label: "Κατασκευαστής", required: false },
    { key: "model", label: "Μοντέλο", required: false },
    { key: "serial_number", label: "Serial Number", required: false },
    { key: "dei_registry_number", label: "Αρ. Μητρώου ΔΕΗ", required: false },
    { key: "tem_internal_code", label: "Εσωτερικός Κωδικός ΤΕΜ", required: false },
  ] as const;
  readonly locationFields = [
    { key: "dexion", label: "Dexion" },
    { key: "shelf", label: "Ράφι" },
    { key: "storage_column", label: "Στήλη" },
  ] as const;
  readonly photos: { key: PhotoField; folder: string; label: string }[] = [
    { key: "equipment_photo", folder: "equipment", label: "Φωτογραφία εξοπλισμού" },
    { key: "location_photo", folder: "locations", label: "Φωτογραφία θέσης" },
  ];
  readonly form = inject(FormBuilder).nonNullable.group({
    code: [String(this.item?.code ?? ""), requiredText],
    description: [String(this.item?.description ?? ""), requiredText],
    manufacturer: [String(this.item?.manufacturer ?? "")],
    model: [String(this.item?.model ?? "")],
    serial_number: [String(this.item?.serial_number ?? "")],
    dei_registry_number: [String(this.item?.dei_registry_number ?? "")],
    tem_internal_code: [String(this.item?.tem_internal_code ?? "")],
    category: [String(this.item?.category ?? "")],
    status: [String(this.item?.status || "Διαθέσιμο")],
    quantity: [Number(this.item?.quantity ?? 1), [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    dexion: [String(this.item?.dexion ?? "")],
    shelf: [String(this.item?.shelf ?? "")],
    storage_column: [String(this.item?.storage_column ?? "")],
    notes: [String(this.item?.notes ?? "")],
  });
  readonly error = signal("");
  readonly pending = signal(false);
  private readonly files: Partial<Record<PhotoField, File>> = {};

  selectFile(key: PhotoField, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.files[key] = file;
    else delete this.files[key];
  }

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.pending()) return;
    this.pending.set(true);
    this.error.set("");
    const fields = new FormData();
    for (const [key, value] of Object.entries(this.form.getRawValue())) fields.set(key, String(value));
    for (const [key, file] of Object.entries(this.files)) fields.set(key, file);
    try {
      const result = await firstValueFrom(this.api.submit(this.action, fields));
      if (result.redirect) await this.navigation.navigateByUrl(result.redirect);
      else this.error.set(result.detail || "Η αποθήκευση απέτυχε.");
    } catch {
      this.error.set("Η σύνδεση με την εφαρμογή απέτυχε.");
    } finally {
      this.pending.set(false);
    }
  }
}

