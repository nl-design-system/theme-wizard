import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import readme from '@nl-design-system-community/clippy-components/src/clippy-card-issue/README.md?raw';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';

const createDefaultTemplate = () => html`
  <clippy-card-issue style="--clippy-card-max-inline-size: 20rem;">
    <span slot="pre-header">#42</span>
    <h2 slot="header">Issue title</h2>
    <p slot="body">Issue description text.</p>
    <div slot="footer">Footer actions</div>
  </clippy-card-issue>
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
          'A `clippy-card` for displaying an issue — the `pre-header` holds the issue number, the `header` the title, the `body` the description, and the `footer` any actions or metadata.',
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
