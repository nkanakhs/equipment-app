import { EquipmentFormComponent } from "./equipment-form/equipment-form.component";
import { RouterLink } from "@angular/router";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink, EquipmentFormComponent],
  selector: "equipment-page",
  templateUrl: "./equipment-create.component.html",
})
export class EquipmentCreateComponent extends PageView {}
