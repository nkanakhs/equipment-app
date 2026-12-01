import { RouterLink } from "@angular/router";
import { Component } from "@angular/core";
import { PageView } from "../core/page-view";

@Component({
  imports: [RouterLink],
  selector: "equipment-page",
  templateUrl: "./access-denied.component.html",
})
export class AccessDeniedComponent extends PageView {}
