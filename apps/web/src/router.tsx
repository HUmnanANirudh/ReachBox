import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { z } from "zod";
import {
  ComposePage,
  DashboardLayout,
  EmailListPage,
  LandingPage,
  LoginPage,
  NotFoundPage,
} from "./features";

/** ?q= is the (debounced) search term, validated like any other input. */
const listSearch = z.object({ q: z.string().trim().max(200).optional().catch(undefined) });

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFoundPage,
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  component: DashboardLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/dashboard",
  beforeLoad: () => {
    throw redirect({ to: "/scheduled" });
  },
});
const scheduledRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/scheduled",
  validateSearch: listSearch,
  component: () => <EmailListPage view="scheduled" />,
});
const sentRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/sent",
  validateSearch: listSearch,
  component: () => <EmailListPage view="sent" />,
});
const composeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/compose",
  component: ComposePage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  loginRoute,
  appRoute.addChildren([dashboardRoute, scheduledRoute, sentRoute, composeRoute]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
