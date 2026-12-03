import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-issue/README.md?raw';
import { severities } from '@nl-design-system-community/clippy-components/src/clippy-card-issue/types.js';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';
import '@nl-design-system-candidate/paragraph-css/paragraph.css';

type Severity = (typeof severities)[number];

const createDefaultTemplate = (title: string = 'Issue title') => html`
  <clippy-card-issue title="${title}" style="--clippy-card-max-inline-size: 20rem;">
    <p class="nl-paragraph" slot="body">Issue description text.</p>
    <p class="nl-paragraph" slot="footer">Footer actions</p>
  </clippy-card-issue>
`;

const createSeverityTemplate = (severity: Severity) => html`
  <clippy-card-issue severity="${severity}" title="Issue title" style="--clippy-card-max-inline-size: 20rem;">
    <p class="nl-paragraph" slot="body">Issue description text.</p>
  </clippy-card-issue>
`;

const createAllSeveritiesHtml = () =>
  `<div style="display: flex; flex-wrap: wrap; gap: 1rem;">${severities
    .map((severity) => templateToHtml(createSeverityTemplate(severity)))
    .join('')}</div>`;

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
        transform: () => createAllSeveritiesHtml(),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: createAllSeveritiesHtml() },
    }),
};

export const LongTitle: Story = {
  name: 'Long title',
  parameters: {
    controls: { disable: true },
    docs: {
      source: {
        transform: () => templateToHtml(createDefaultTemplate('The quick brown fox jumps over the lazy dog')),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: {
        __html: templateToHtml(createDefaultTemplate('The quick brown fox jumps over the lazy dog')),
      },
    }),
};
