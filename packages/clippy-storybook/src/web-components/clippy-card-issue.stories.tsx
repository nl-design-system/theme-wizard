import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-issue/README.md?raw';
import { purposes } from '@nl-design-system-community/clippy-components/src/clippy-card-issue/types.js';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';
import '@nl-design-system-candidate/paragraph-css/paragraph.css';
import '@nl-design-system-candidate/data-badge-css/data-badge.css';

type Purpose = (typeof purposes)[number];

const createDefaultTemplate = (label: string = 'Issue label') => html`
  <clippy-card-issue label="${label}" style="--clippy-card-max-inline-size: 20rem;">
    <p class="nl-paragraph" slot="body">Issue description text.</p>
    <p class="nl-paragraph" slot="footer">Footer actions</p>
  </clippy-card-issue>
`;

const createHeaderSlotTemplate = (label: string = 'Issue label') => html`
  <clippy-card-issue style="--clippy-card-max-inline-size: 20rem;">
    <h3 slot="header">${label}</h3>
    <span class="nl-data-badge" slot="header">3</span>
    <p class="nl-paragraph" slot="body">Issue description text.</p>
    <p class="nl-paragraph" slot="footer">Footer actions</p>
  </clippy-card-issue>
`;

const createPurposeTemplate = (purpose: Purpose) => html`
  <clippy-card-issue purpose="${purpose}" label="Issue label" style="--clippy-card-max-inline-size: 20rem;">
    <p class="nl-paragraph" slot="body">Issue description text.</p>
  </clippy-card-issue>
`;

const createAllPurposesHtml = () =>
  `<div style="display: flex; flex-wrap: wrap; gap: 1rem;">${purposes
    .map((purpose) => templateToHtml(createPurposeTemplate(purpose)))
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
          'A `clippy-card` for displaying an issue — the `header` holds the label (with a purpose icon), the `body` the description, and the `footer` any actions or metadata. Defaults to `purpose="info"`.',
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

export const Purposes: Story = {
  name: 'Purposes',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Each `purpose` renders a matching icon in the header.',
      },
      source: {
        transform: () => createAllPurposesHtml(),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: createAllPurposesHtml() },
    }),
};

export const HeaderSlot: Story = {
  name: 'Header slot',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'You can override the label by passing anything into the `header` slot.',
      },
      source: {
        transform: () => templateToHtml(createHeaderSlotTemplate()),
        type: 'code',
      },
    },
  },
  render: () =>
    React.createElement('div', {
      dangerouslySetInnerHTML: {
        __html: templateToHtml(createHeaderSlotTemplate()),
      },
    }),
};

export const LongLabel: Story = {
  name: 'Long label',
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
