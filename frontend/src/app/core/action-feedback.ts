import { Injectable, signal } from "@angular/core";

@Injectable()
export class ActionFeedback {
  readonly error = signal("");
  readonly confirmation = signal<{ message: string; accept: () => void } | null>(null);
}

