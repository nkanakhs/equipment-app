import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, firstValueFrom, fromEvent, of, takeUntil, throwError } from "rxjs";

export interface EquipmentPreview {
  id: number;
  code?: string;
  description?: string;
  manufacturer?: string;
  model?: string;
  status?: string;
  category?: string;
  notes?: string;
  quantity?: number;
  alternatives?: EquipmentPreview[];
  equipment_photo_url?: string;
  location_photo_url?: string;
  dei_registry_number?: string;
  tem_internal_code?: string;
  serial_number?: string;
  location?: string;
}

@Injectable({ providedIn: "root" })
export class EquipmentApi {
  private readonly http = inject(HttpClient);

  loadPreview(id: number, signal: AbortSignal): Promise<EquipmentPreview | null> {
    return firstValueFrom(
      this.http.get<EquipmentPreview>("/api/equipment/" + encodeURIComponent(id)).pipe(
        takeUntil(fromEvent(signal, "abort")),
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status > 0 ? of(null) : throwError(() => error),
        ),
      ),
      { defaultValue: null },
    );
  }
}