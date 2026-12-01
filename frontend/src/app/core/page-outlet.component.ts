import { NgComponentOutlet } from "@angular/common";
import { Component, inject, Type } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { SidebarComponent } from "../shared/sidebar/sidebar.component";
import { ActionFeedback } from "./action-feedback";
import { PAGE_DATA, PageData } from "./page-view";

export interface ResolvedPage {
  component: Type<unknown>;
  page: PageData;
  activePage?: string;
}

@Component({
  selector: "equipment-page-outlet",
  imports: [NgComponentOutlet, SidebarComponent],
  providers: [
    ActionFeedback,
    { provide: PAGE_DATA, useFactory: () => (inject(ActivatedRoute).snapshot.data["page"] as ResolvedPage).page },
  ],
  template: `
    @if (view.activePage !== undefined) {
      <div class="app-container">
        <equipment-sidebar [activePage]="view.activePage" />
        <ng-container *ngComponentOutlet="view.component" />
      </div>
    } @else {
      <div [class.auth-body]="view.page.view === 'login'">
        <ng-container *ngComponentOutlet="view.component" />
      </div>
    }
    @if (feedback.error(); as message) {
      <div class="app-toast-container" role="alert">
        <div class="app-toast app-toast-error show">
          <div class="app-toast-content"><strong>Η ενέργεια δεν ολοκληρώθηκε</strong><span>{{ message }}</span></div>
          <button class="app-toast-close" type="button" aria-label="Κλείσιμο" (click)="feedback.error.set('')">×</button>
        </div>
      </div>
    }
  `,
  styles: [":host { display: contents; }"],
})
export class PageOutletComponent {
  readonly feedback = inject(ActionFeedback);
  readonly view = inject(ActivatedRoute).snapshot.data["page"] as ResolvedPage;
}

