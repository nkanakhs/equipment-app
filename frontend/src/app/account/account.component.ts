import { FormActionDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./account.component.html",
})
export class AccountComponent extends PageView {}
