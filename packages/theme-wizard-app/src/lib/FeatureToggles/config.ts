/** Default state of every feature toggle. Removing an id here also removes it from users' storage. */
export const featureToggleDefaults = {
  // Keep showing the scraper loaders for at least 3s + 3s
  'scraper-minimum-loading-time': true,
  // Show the validation drawer in the page header
  'validation-drawer': false,
} as const satisfies Record<string, boolean>;

export type FeatureId = keyof typeof featureToggleDefaults;
