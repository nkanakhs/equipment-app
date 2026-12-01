import { Directive, inject, InjectionToken } from "@angular/core";

import { Router } from "@angular/router";

export interface Identity {
  id: number;
  username: string;
  full_name: string;
  role: "ADMIN" | "USER";
}

export interface PageData {
  view: string;
  data: Record<string, any>;
  user: Identity | null;
}

export const PAGE_DATA = new InjectionToken<PageData>("page data");

@Directive()
export class PageView {
  protected readonly page = inject(PAGE_DATA);
  readonly user = this.page.user;
  private readonly router = inject(Router);

  get data() {
    return this.page.data;
  }

  truth(value: unknown) {
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  }

  length(value: {length: number} | null | undefined) {
    return value?.length ?? 0;
  }

  upper(value: string | null | undefined) {
    return value?.toUpperCase() ?? "";
  }

  lower(value: string | null | undefined) {
    return value?.toLowerCase() ?? "";
  }

  coordinate(value: number | string) {
    return Number(value).toFixed(6);
  }

  round(value: number) {
    return Math.round(value);
  }

  date(value: string | null | undefined) {
    if (!value) return "—";
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? [match[3], match[2], match[1]].join("-") : value;
  }

  dateTime(value: string | null | undefined) {
    return value?.replace("T", " ") ?? "";
  }

  query(name: string) {
    return new URLSearchParams(location.search).get(name);
  }

  pageUrl(page: number) {
    const url = new URL(location.href);
    url.searchParams.set("page", String(page));
    return url.pathname + url.search;
  }

  link(url: string) {
    return this.router.parseUrl(url);
  }

  pageNumbers(total: number) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  print() {
    window.print();
  }
}
