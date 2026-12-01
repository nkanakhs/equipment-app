import { Component, input } from "@angular/core";

export interface DashboardMetric {
  label: string;
  value: number;
  tone: "blue" | "green" | "cyan" | "amber" | "red";
  description: string;
  breakdown?: readonly { label: string; value: number }[];
}

@Component({
  selector: "equipment-dashboard-metric",
  templateUrl: "./dashboard-metric.component.html",
  styles: [":host { display: contents; }"],
})
export class DashboardMetricComponent {
  readonly metric = input.required<DashboardMetric>();
}

