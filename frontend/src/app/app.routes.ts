import { Title } from "@angular/platform-browser";
import { inject, Type } from "@angular/core";
import { RedirectCommand, ResolveFn, Route, Router, Routes } from "@angular/router";
import { catchError, of, switchMap } from "rxjs";
import { PageApi } from "./core/api";
import { PageOutletComponent, ResolvedPage } from "./core/page-outlet.component";
import { AccessDeniedComponent } from "./access/access-denied.component";
import { LoadErrorComponent } from "./shared/load-error/load-error.component";

function pageRoute(
  path: string, title: string, load: () => Promise<Type<unknown>>, activePage?: string,
): Route {
  const resolvePage: ResolveFn<ResolvedPage> = (_route, state) => {
    const router = inject(Router);
    const pageTitle = inject(Title);
    const loadError = (detail = "Αποτυχία φόρτωσης.") => {
      pageTitle.setTitle("Αποτυχία φόρτωσης");
      return { component: LoadErrorComponent, page: { view: "error", data: { detail }, user: null } };
    };

    return inject(PageApi).load(state.url).pipe(
      switchMap(async response => {
        if (response.redirect) return new RedirectCommand(router.parseUrl(response.redirect));
        const page = { view: response.view ?? "", data: response.data ?? {}, user: response.user ?? null };
        if (response.status === 403) {
          pageTitle.setTitle("Πρόσβαση");
          return { component: AccessDeniedComponent, page, activePage: "" };
        }
        if (!response.view) return loadError(response.detail);
        const component = await load();
        const dynamicTitle =
          (path === "" && page.data["settings"]?.application_name) ||
          (path === "equipment/:id" && page.data["item"]?.description) ||
          (path === "missions/:id" && page.data["selected_mission"]?.mission_code);
        pageTitle.setTitle(dynamicTitle || title);
        return { component, page, activePage };
      }),
      catchError(() => of(loadError())),
    );
  };

  return {
    path,
    pathMatch: "full",
    component: PageOutletComponent,
    runGuardsAndResolvers: "always",
    resolve: { page: resolvePage },
  };
}

export const routes: Routes = [
  pageRoute("", "Equipment Library Manager", () => import("./dashboard/dashboard.component").then(module => module.DashboardComponent), "dashboard"),
  pageRoute("login", "Σύνδεση", () => import("./auth/login.component").then(module => module.LoginComponent)),
  pageRoute("account", "Ο λογαριασμός μου", () => import("./account/account.component").then(module => module.AccountComponent), "account"),
  pageRoute("equipment", "Εξοπλισμός", () => import("./equipment/equipment-list/equipment-list.component").then(module => module.EquipmentListComponent), "equipment"),
  pageRoute("equipment/new", "Νέα καταχώριση", () => import("./equipment/equipment-create.component").then(module => module.EquipmentCreateComponent), "equipment"),
  pageRoute("equipment/:id/edit", "Επεξεργασία εξοπλισμού", () => import("./equipment/equipment-edit.component").then(module => module.EquipmentEditComponent), "equipment"),
  pageRoute("equipment/:id", "Καρτέλα εξοπλισμού", () => import("./equipment/equipment-detail/equipment-detail.component").then(module => module.EquipmentDetailComponent), "equipment"),
  pageRoute("checkout-return", "Χρέωση / Επιστροφή", () => import("./checkout/checkout-return.component").then(module => module.CheckoutReturnComponent), "checkout"),
  pageRoute("missions/:id", "Αποστολή", () => import("./missions/mission-detail.component").then(module => module.MissionDetailComponent), "checkout"),
  pageRoute("history/missions", "Εκτός έδρας χρεώσεις", () => import("./history/mission-history.component").then(module => module.MissionHistoryComponent), "history"),
  pageRoute("history/individual", "Μεμονωμένες χρεώσεις", () => import("./history/individual-history.component").then(module => module.IndividualHistoryComponent), "history"),
  pageRoute("picking-lists", "Picking Lists", () => import("./picking-lists/picking-lists.component").then(module => module.PickingListsComponent), "equipment"),
  pageRoute("teams", "Πόροι & Σταθμοί", () => import("./teams/teams.component").then(module => module.TeamsComponent), "teams"),
  pageRoute("locations", "Θέσεις αποθήκευσης", () => import("./locations/locations.component").then(module => module.LocationsComponent), "locations"),
  pageRoute("categories", "Κατηγορίες", () => import("./categories/categories.component").then(module => module.CategoriesComponent), "categories"),
  pageRoute("settings", "Ρυθμίσεις", () => import("./settings/settings.component").then(module => module.SettingsComponent), "settings"),
  { path: "history", pathMatch: "full", redirectTo: "history/missions" },
  pageRoute("**", "Η σελίδα δεν είναι διαθέσιμη", () => Promise.resolve(LoadErrorComponent)),
];
