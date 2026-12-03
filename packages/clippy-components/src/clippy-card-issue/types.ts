export const severities = ['info', 'positive', 'negative', 'warning'] as const;
export type Severity = (typeof severities)[number];
