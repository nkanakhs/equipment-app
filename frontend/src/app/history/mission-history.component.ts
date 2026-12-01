import { RouterLink } from "@angular/router";
import { QueryFormDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { HistoryExportView } from "./history-export-view";

@Component({
  imports: [RouterLink, QueryFormDirective],
  selector: "equipment-page",
  templateUrl: "./mission-history.component.html",
})
export class MissionHistoryComponent extends HistoryExportView {
}
