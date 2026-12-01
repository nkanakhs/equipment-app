import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { firstValueFrom } from "rxjs";
import { PageApi } from "../core/api";
import { PageView } from "../core/page-view";

@Component({
  selector: "equipment-page",
  templateUrl: "./login.component.html",
  styleUrl: "./login.component.scss",
  imports: [ReactiveFormsModule],
})
export class LoginComponent extends PageView {
  private readonly api = inject(PageApi);
  private readonly navigation = inject(Router);
  readonly pending = signal(false);
  readonly error = signal("");
  readonly form = inject(FormBuilder).nonNullable.group({
    username: ["", Validators.required],
    password: ["", Validators.required],
  });

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.pending()) return;
    this.pending.set(true);
    this.error.set("");
    const fields = new FormData();
    for (const [key, value] of Object.entries(this.form.getRawValue())) fields.set(key, value);
    fields.set("next_path", this.data["next_path"] || "/");
    try {
      const result = await firstValueFrom(this.api.submit("/login", fields));
      if (result.redirect) await this.navigation.navigateByUrl(result.redirect);
      else this.error.set(result.data?.["error"] || result.detail || "Η σύνδεση απέτυχε.");
    } catch {
      this.error.set("Η σύνδεση με την εφαρμογή απέτυχε.");
    } finally {
      this.pending.set(false);
    }
  }
}

