import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-component';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-component/README.md?raw';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';

const createDefaultTemplate = () => html`
  <clippy-card-component style="--clippy-card-max-inline-size: 20rem;">
    <h2 slot="header">Button</h2>
    <p slot="body">A button for actions.</p>
    <a slot="link" href="#">Ga naar <q>Button</q></a>
  </clippy-card-component>
`;

const meta = {
  id: 'clippy-card-component',
  args: {},
  parameters: {
    docs: {
      description: {
        component: readme,
      },
    },
  },
  tags: ['autodocs'],
  title: 'clippy/Card Component',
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
          'A `clippy-card-as-link` representing a single component in a list — the whole item is a single link via `<a slot="link">`. Barebones for now; will be developed further.',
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
