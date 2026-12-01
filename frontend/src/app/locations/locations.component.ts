import { FormActionDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./locations.component.html",
})
export class LocationsComponent extends PageView {
  readonly openEditors = new Set<string>();

  toggleEditor(key: string) {
    if (!this.openEditors.delete(key)) this.openEditors.add(key);
  }
}
