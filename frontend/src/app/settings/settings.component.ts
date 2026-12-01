import { RouterLink } from "@angular/router";
import { FormActionDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink, FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./settings.component.html",
})
export class SettingsComponent extends PageView {}
