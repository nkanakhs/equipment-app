import { RouterLink } from "@angular/router";
import { FormActionDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./teams.component.html",
})
export class TeamsComponent extends PageView {
  readonly openEditors = new Set<string>();

  toggleEditor(key: string) {
    if (!this.openEditors.delete(key)) this.openEditors.add(key);
  }
}
