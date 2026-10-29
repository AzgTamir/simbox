/** Words users read when SimBox refuses something itself. They never name a role. */
export const SimBoxMessages = {
  restricted: "You can't open this item.",
  notFound: 'That item no longer exists.',
  notAllowed: "You can't do that here.",
  simsNotWired: "This part of SimBox isn't connected to SIMS yet.",
  badCredentials: 'Wrong username or password.',
  sessionEnded: 'Your session ended. Sign in again.',
  internal: 'Something went wrong on our side.',
} as const;
