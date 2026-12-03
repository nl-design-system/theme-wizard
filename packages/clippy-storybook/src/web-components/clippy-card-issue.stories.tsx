import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-issue/README.md?raw';
import { severities } from '@nl-design-system-community/clippy-components/src/clippy-card-issue/types';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';

const createDefaultTemplate = () => html`
  <clippy-card-issue style="--clippy-card-max-inline-size: 20rem;">
    <h2 slot="header">Issue title</h2>
    <p slot="body">Issue description text.</p>
    <div slot="footer">Footer actions</div>
  </clippy-card-issue>
`;

const createSeverityTemplate = (severity: (typeof severities)[number]) => html`
  <clippy-card-issue severity="${severity}" style="--clippy-card-max-inline-size: 20rem;">
    <h2 slot="header">Issue title</h2>
    <p slot="body">Issue description text.</p>
  </clippy-card-issue>
`;

const createAllSeveritiesTemplate = () => html`
  <div style="display: flex; flex-wrap: wrap; gap: 1rem;">
    ${severities.map((severity) => createSeverityTemplate(severity))}
  </div>
`;

const meta = {
  id: 'clippy-card-issue',
  args: {},
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  tags: ['autodocs'],
  title: 'clippy/Card Issue',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: 'Default',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A `clippy-card` for displaying an issue — the `header` holds the title (with a severity icon), the `body` the description, and the `footer` any actions or metadata. Defaults to `severity="info"`.',
      },
      source: {
        transform: () => templateToHtml(createDefaultTemplate()),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: templateToHtml(createDefaultTemplate()) },
    }),
};

export const Severities: Story = {
  name: 'Severities',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each `severity` renders a matching icon in the header: `negative` an alert triangle, `warning` an alert circle, `info` and `positive` an info circle.',
      },
      source: {
        transform: () => templateToHtml(createAllSeveritiesTemplate()),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: templateToHtml(createAllSeveritiesTemplate()) },
    }),
};
