import type { Meta, StoryObj } from '@storybook/react-vite';
import '@nl-design-system-community/clippy-components/clippy-skip-link';
import readme from '@nl-design-system-community/clippy-components/src/clippy-skip-link/README.md?raw';
import React from 'react';

interface StoryArgs {
  href: string;
  content: string;
  visible: boolean;
  visibleOnFocus: boolean;
}

const defaultArgs: StoryArgs = {
  content: 'Skip to main content',
  href: '#main',
  visible: false,
  visibleOnFocus: false,
};

// Built as a plain string: boolean attributes must be emitted as bare attribute
// names (eg. `visible-on-focus`), which lit `?`-bindings cannot express as HTML.
const createTemplate = (args: StoryArgs = defaultArgs): string => {
  const attributes = [
    `href="${args.href}"`,
    args.visible ? 'visible' : '',
    args.visibleOnFocus ? 'visible-on-focus' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `
  <clippy-skip-link ${attributes}>${args.content}</clippy-skip-link>
  <main id="main">
    <p>Main content. Press Tab to focus the skip link above.</p>
  </main>
`;
};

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
    visible: {
      control: 'boolean',
      description: 'Pin the skip link visibly in place (nl-skip-link--visible)',
    },
    visibleOnFocus: {
      control: 'boolean',
      description: 'Hide the skip link until it receives keyboard focus (nl-skip-link--visible-on-focus)',
    },
  },
  parameters: {
    docs: {
      description: {
        component: readme,
      },
      source: {
        transform: () => createTemplate(defaultArgs),
        type: 'code',
      },
    },
  },
  render: (args) =>
    React.createElement('div', {
      dangerouslySetInnerHTML: { __html: createTemplate(args) },
    }),
  tags: ['autodocs'],
  title: 'Clippy/Skip Link',
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<StoryArgs>;

export const Default: Story = {};

export const VisibleOnFocus: Story = {
  args: {
    visibleOnFocus: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'With `visible-on-focus` the skip link is hidden until it receives keyboard focus.',
      },
      source: {
        transform: () => createTemplate({ ...defaultArgs, visibleOnFocus: true }),
        type: 'code',
      },
    },
  },
};

export const VisibleAndVisibleOnFocus: Story = {
  args: {
    visible: true,
    visibleOnFocus: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'With both `visible` and `visible-on-focus` set, the `nl-skip-link--visible` rule wins in the stylesheet and the skip link stays visible. Mainly used to programatically show the skip link.',
      },
      source: {
        transform: () => createTemplate({ ...defaultArgs, visible: true, visibleOnFocus: true }),
        type: 'code',
      },
    },
  },
};
