export const purposes = ['info', 'success', 'error', 'warning'] as const;
export type Purpose = (typeof purposes)[number];
