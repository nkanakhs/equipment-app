import { RouterLink } from "@angular/router";
import { Component, inject } from "@angular/core";

import { PAGE_DATA } from "../../core/page-view";

@Component({
  imports: [RouterLink],
  selector: "equipment-page",
  templateUrl: "./load-error.component.html",
})
export class LoadErrorComponent {
  readonly message = inject(PAGE_DATA).data["detail"];
}
