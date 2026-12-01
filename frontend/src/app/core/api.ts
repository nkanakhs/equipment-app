import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, map, of, throwError } from "rxjs";
import type { PageData } from "./page-view";

interface ApiReply extends Partial<PageData> {
  redirect?: string;
  detail?: string;
}

@Injectable({ providedIn: "root" })
export class PageApi {
  private readonly http = inject(HttpClient);

  load(path: string) {
    return this.request("GET", path.split("#")[0]);
  }

  submit(path: string, fields: FormData) {
    return this.request("POST", path, fields);
  }

  private request(method: "GET" | "POST", path: string, body?: FormData) {
    return this.http.request<ApiReply>(method, "/api/app" + path, {
      body,
      observe: "response",
      headers: { "X-ELM-Navigation": "json", Accept: "application/json" },
    }).pipe(
      map(response => ({ ...response.body, status: response.status })),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status > 0) {
          const body: ApiReply = typeof error.error === "object" ? error.error ?? {} : {};
          return of({ ...body, status: error.status });
        }
        return throwError(() => error);
      }),
    );
  }
}

