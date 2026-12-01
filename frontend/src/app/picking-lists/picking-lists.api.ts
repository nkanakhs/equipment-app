import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, firstValueFrom, of, throwError } from "rxjs";

export interface PickingAlternative {
  id: number;
  code: string;
  description: string;
}

interface PickingResult {
  ok?: boolean;
  message?: string;
  detail?: string;
  alternative?: PickingAlternative;
}

@Injectable({ providedIn: "root" })
export class PickingListsApi {
  private readonly http = inject(HttpClient);

  addItem(listId: number, equipmentId: number): Promise<PickingResult> {
    return firstValueFrom(this.http.post<PickingResult>(
      `/api/picking-lists/${listId}/items/${equipmentId}`, null,
    ).pipe(
      catchError((error: unknown) =>
        error instanceof HttpErrorResponse && error.error && typeof error.error === "object"
          ? of(error.error as PickingResult)
          : throwError(() => error),
      ),
    ));
  }
}