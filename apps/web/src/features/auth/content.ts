export type AuthMode = "signin" | "signup";

/** Left-hand panel: what ReachBox does, in three plain facts. */
export const SHOWCASE = {
  title: "Write it once. Let the schedule do the rest.",
  points: [
    "Each email goes out at its own time.",
    "Hourly limits are respected per sender.",
    "Nothing is ever sent twice.",
  ],
} as const;

export const AUTH_COPY: Record<
  AuthMode,
  {
    title: string;
    lead: string;
    button: string;
    switchPrompt: string;
    switchLabel: string;
    switchTo: "/login" | "/signup";
  }
> = {
  signin: {
    title: "Welcome back.",
    lead: "Sign in with your Google account to see your schedule.",
    button: "Continue with Google",
    switchPrompt: "New to ReachBox?",
    switchLabel: "Create an account",
    switchTo: "/signup",
  },
  signup: {
    title: "Create your account.",
    lead: "Start free with your Google account. Your first campaign takes minutes.",
    button: "Sign up with Google",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchTo: "/login",
  },
};
