import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PageView } from "../core/page-view";
import { DashboardMapComponent } from "./dashboard-map.component";
import { DashboardMetric, DashboardMetricComponent } from "./dashboard-metric.component";

@Component({
  selector: "equipment-page",
  imports: [RouterLink, DashboardMapComponent, DashboardMetricComponent],
  templateUrl: "./dashboard.component.html",
})
export class DashboardComponent extends PageView {
  private readonly counts = this.data as {
    total: number;
    available: number;
    in_use_total: number;
    in_use: number;
    on_mission: number;
    maintenance: number;
    out_of_service: number;
  };

  readonly metrics: readonly DashboardMetric[] = [
    { label: "Σύνολο εξοπλισμού", tone: "blue", value: this.counts.total, description: "Συνολικές καταχωρίσεις" },
    { label: "Διαθέσιμα", tone: "green", value: this.counts.available, description: "Άμεσα αξιοποιήσιμα" },
    {
      label: "Σε χρήση", tone: "cyan", value: this.counts.in_use_total, description: "Εξοπλισμός εκτός βιβλιοθήκης",
      breakdown: [
        { label: "Μεμονωμένες", value: this.counts.in_use },
        { label: "Ομαδικές", value: this.counts.on_mission },
      ],
    },
    { label: "Σε συντήρηση", tone: "amber", value: this.counts.maintenance, description: "Προσωρινά μη διαθέσιμα" },
    { label: "Εκτός λειτουργίας", tone: "red", value: this.counts.out_of_service, description: "Μη λειτουργικός εξοπλισμός" },
  ];
}

