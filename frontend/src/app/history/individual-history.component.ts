import { RouterLink } from "@angular/router";
import { FormActionDirective, QueryFormDirective } from "../core/form-actions.directive";
import { Component, HostListener } from "@angular/core";
import { HistoryExportView } from "./history-export-view";

@Component({
  imports: [RouterLink, FormActionDirective, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./individual-history.component.html",
  styleUrl: "./individual-history.component.scss",
})
export class IndividualHistoryComponent extends HistoryExportView {

  returnComment: string | null = null;

  openReturnComment(target: EventTarget | null) {
    if (target instanceof HTMLElement) this.returnComment = target.dataset["returnComment"] || "—";
  }

  @HostListener("document:keydown.escape")
  closeReturnComment(event?: MouseEvent) {
    if (!event || event.target === event.currentTarget) this.returnComment = null;
  }
}
