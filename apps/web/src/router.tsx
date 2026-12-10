import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  redirect,
} from "@tanstack/react-router";
// Direct paths, not the ./features barrel: a barrel import would pull every page into
// the entry chunk. Each page below is its own chunk, so the landing page ships without
// the dashboard (and the dashboard without the landing page's animation code).
import { parseListSearch, parseSentSearch } from "./features/dashboard/emails/list-search";
import { NotFoundPage } from "./features/not-found-page";

const LandingPage = lazyRouteComponent(
  () => import("./features/landing/landing-page"),
  "LandingPage",
);
const LoginPage = lazyRouteComponent(() => import("./features/auth/login-page"), "LoginPage");
const SignupPage = lazyRouteComponent(() => import("./features/auth/login-page"), "SignupPage");
const DashboardLayout = lazyRouteComponent(
  () => import("./features/dashboard/layout/dashboard-layout"),
  "DashboardLayout",
);
const EmailListPage = lazyRouteComponent(
  () => import("./features/dashboard/emails/email-list-page"),
  "EmailListPage",
);
const EmailDetailPage = lazyRouteComponent(
  () => import("./features/dashboard/emails/email-detail-page"),
  "EmailDetailPage",
);
const ComposePage = lazyRouteComponent(
  () => import("./features/dashboard/compose/compose-page"),
  "ComposePage",
);
const EditEmailPage = lazyRouteComponent(
  () => import("./features/dashboard/compose/edit-email-page"),
  "EditEmailPage",
);

/** Loaded on demand so the landing page doesn't ship the auth client. */
const signedIn = async () => {
  const { authClient } = await import("./lib/auth-client");
  return !!(await authClient.getSession()).data;
};

const guestOnly = async () => {
  if (await signedIn()) throw redirect({ to: "/scheduled" });
};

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
  beforeLoad: guestOnly,
  component: LoginPage,
});
const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signup",
  beforeLoad: guestOnly,
  component: SignupPage,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  beforeLoad: async () => {
    if (!(await signedIn())) throw redirect({ to: "/login" });
  },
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
  validateSearch: parseListSearch,
  component: () => <EmailListPage view="scheduled" />,
});
const sentRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/sent",
  validateSearch: parseSentSearch,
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
  signupRoute,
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
