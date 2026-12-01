import { EquipmentFormComponent } from "./equipment-form/equipment-form.component";
import { RouterLink } from "@angular/router";
import { FormActionDirective } from "../core/form-actions.directive";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [EquipmentFormComponent, RouterLink, FormActionDirective],
  selector: "equipment-page",
  templateUrl: "./equipment-edit.component.html",
})
export class EquipmentEditComponent extends PageView {}
