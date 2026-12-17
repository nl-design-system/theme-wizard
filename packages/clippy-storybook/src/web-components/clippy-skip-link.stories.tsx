import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-skip-link';
import { html } from 'lit';
import React from 'react';
import { templateToHtml } from '../utils/templateToHtml';

interface StoryArgs {
  href: string;
  content: string;
}

const defaultArgs: StoryArgs = {
  content: 'Skip to main content',
  href: '#main',
};

const createTemplate = (args: StoryArgs = defaultArgs) => html`
  <clippy-skip-link href=${args.href}>${args.content}</clippy-skip-link>
  <main id="main">
    <p>Main content. Press Tab to focus the skip link above.</p>
  </main>
`;

const meta = {
  id: 'clippy-skip-link',
  args: defaultArgs,
  argTypes: {
    content: {
      control: 'text',
      description: 'The link text',
    },
    href: {
      control: 'text',
      description: 'The target the skip link navigates to',
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'A skip link that becomes visible when it receives keyboard focus.',
      },
      source: {
        transform: () => templateToHtml(createTemplate(defaultArgs)),
        type: 'code',
      },
    },
  },
  render: (args) =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: templateToHtml(createTemplate(args)) },
    }),
  tags: ['autodocs'],
  title: 'Clippy/Skip Link',
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<StoryArgs>;

export const Default: Story = {};
