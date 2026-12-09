/** Sample signed-in user for the prototype. */
export const mockUser = {
  name: "Alex Morgan",
  email: "alex@reachbox.dev",
};

export type MockUser = typeof mockUser;

/** Mailboxes the user can send from. Hourly limits apply to each one separately. */
export const mockSenders = [
  "alex@reachbox.dev",
  "alex.morgan@reachbox.dev",
  "outreach@reachbox.dev",
];
