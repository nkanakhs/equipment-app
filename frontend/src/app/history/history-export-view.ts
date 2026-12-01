import { Directive, signal } from "@angular/core";
import { PageView } from "../core/page-view";

@Directive()
export abstract class HistoryExportView extends PageView {
  readonly exportMode = signal(false);
  readonly selected = signal<ReadonlySet<string>>(new Set());

  toggleExport() {
    if (this.exportMode()) {
      this.cancelExport();
    } else {
      this.exportMode.set(true);
    }
  }

  cancelExport() {
    this.exportMode.set(false);
    this.selected.set(new Set());
  }

  selectExportItem(key: string, checked: boolean) {
    const items = new Set(this.selected());
    if (checked) items.add(key);
    else items.delete(key);
    this.selected.set(items);
  }
}
