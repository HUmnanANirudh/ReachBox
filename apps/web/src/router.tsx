import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import {
  ComposePage,
  DashboardLayout,
  EditEmailPage,
  EmailDetailPage,
  EmailListPage,
  listSearchSchema,
  LandingPage,
  LoginPage,
  NotFoundPage,
  sentSearchSchema,
} from "./features";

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
  validateSearch: listSearchSchema,
  component: () => <EmailListPage view="scheduled" />,
});
const sentRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/sent",
  validateSearch: sentSearchSchema,
  component: () => <EmailListPage view="sent" />,
});
const scheduledEmailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/scheduled/$emailId",
  component: function ScheduledEmail() {
    const { emailId } = scheduledEmailRoute.useParams();
    return <EmailDetailPage key={emailId} view="scheduled" emailId={emailId} />;
  },
});
const editEmailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/scheduled/$emailId/edit",
  component: function EditEmail() {
    const { emailId } = editEmailRoute.useParams();
    return <EditEmailPage key={emailId} emailId={emailId} />;
  },
});
const sentEmailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/sent/$emailId",
  component: function SentEmail() {
    const { emailId } = sentEmailRoute.useParams();
    return <EmailDetailPage key={emailId} view="sent" emailId={emailId} />;
  },
});
const composeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/compose",
  component: ComposePage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  loginRoute,
  appRoute.addChildren([
    dashboardRoute,
    scheduledRoute,
    scheduledEmailRoute,
    editEmailRoute,
    sentRoute,
    sentEmailRoute,
    composeRoute,
  ]),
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
