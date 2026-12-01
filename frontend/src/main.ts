import { provideHttpClient } from "@angular/common/http";
import { bootstrapApplication } from "@angular/platform-browser";
import { BaseRouteReuseStrategy, provideRouter, RouteReuseStrategy, withInMemoryScrolling, withRouterConfig } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

class PageReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(): boolean {
    return false;
  }
}

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideRouter(routes,
      withRouterConfig({ onSameUrlNavigation: "reload" }),
      withInMemoryScrolling({ anchorScrolling: "enabled", scrollPositionRestoration: "enabled" }),
    ),
    { provide: RouteReuseStrategy, useClass: PageReuseStrategy },
  ],
}).catch(console.error);

