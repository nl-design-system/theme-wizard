import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-feature';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-feature/README.md?raw';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';

const createDefaultTemplate = () => html`
  <clippy-card-feature style="--clippy-card-max-inline-size: 40rem;">
    <h2 slot="header">Accordion</h2>
    <p slot="body">Secties met de mogelijkheid om gerelateerde content te tonen en weer te verbergen.</p>
    <a slot="link" href="#">Bekijk Accordion component</a>
    <img slot="pre-header" src="//via.placeholder.com/960x540" />
  </clippy-card-feature>
`;

const meta = {
  id: 'clippy-card-feature',
  args: {},
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  tags: ['autodocs'],
  title: 'clippy/Card Feature',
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
          'A `clippy-card-as-link` representing a single feature in a list — the whole item is a single link via `<a slot="link">`. Barebones for now; will be developed further.',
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
