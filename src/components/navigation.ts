import type { PageCopy } from "../content.ts";

export interface NavigationLink {
  label: string;
  href: string;
}
export function navigationLinks(copy: PageCopy): NavigationLink[] {
  return [
    { label: copy.nav.products, href: "#products" },
    { label: copy.nav.network, href: "#network" },
    { label: copy.nav.audiences, href: "#audiences" },
    { label: copy.nav.team, href: "#team" },
  ];
}
