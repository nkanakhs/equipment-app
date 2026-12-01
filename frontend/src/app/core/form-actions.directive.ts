import { Directive, ElementRef, HostListener, inject, input, signal } from "@angular/core";
import { Router } from "@angular/router";
import { firstValueFrom } from "rxjs";
import { ActionFeedback } from "./action-feedback";
import { PageApi } from "./api";

@Directive({ selector: "form[appAction]" })
export class FormActionDirective {
  readonly confirmMessage = input("", { alias: "data-confirm-message" });
  readonly pending = signal(false);
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef).nativeElement;
  private readonly api = inject(PageApi);
  private readonly router = inject(Router);
  private readonly feedback = inject(ActionFeedback);

  @HostListener("submit", ["$event"])
  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.pending()) return;
    this.feedback.error.set("");
    const fields = new FormData(this.form, event.submitter);
    const action = this.form.getAttribute("action") || location.pathname;
    const message = this.confirmMessage();
    if (message) {
      this.feedback.confirmation.set({ message, accept: () => void this.submit(action, fields) });
      return;
    }
    void this.submit(action, fields);
  }

  private async submit(action: string, fields: FormData) {
    this.pending.set(true);
    try {
      const result = await firstValueFrom(this.api.submit(action, fields));
      if (result.redirect) await this.router.navigateByUrl(result.redirect);
      else this.feedback.error.set(result.detail || "Η ενέργεια δεν ολοκληρώθηκε.");
    } catch {
      this.feedback.error.set("Η σύνδεση με την εφαρμογή απέτυχε.");
    } finally {
      this.pending.set(false);
    }
  }
}

@Directive({ selector: "form[appQueryForm]" })
export class QueryFormDirective {
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef).nativeElement;
  private readonly router = inject(Router);

  @HostListener("submit", ["$event"])
  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const url = new URL(this.form.action, location.origin);
    url.search = "";
    new FormData(this.form, event.submitter).forEach((value, key) => {
      if (typeof value === "string") url.searchParams.append(key, value);
    });
    void this.router.navigateByUrl(url.pathname + url.search);
  }
}

