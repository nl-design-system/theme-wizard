import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import '@nl-design-system-community/clippy-components/clippy-button';
import '@nl-design-system-community/clippy-components/clippy-icon';
import '@nl-design-system-community/clippy-components/clippy-toggletip';
import '@nl-design-system-candidate/button-css/button.css';

interface ToggletipStoryArgs {
  position: 'block-start' | 'inline-end' | 'block-end' | 'inline-start';
  content: string;
}

const meta: Meta<ToggletipStoryArgs> = {
  id: 'clippy-toggletip',
  argTypes: {
    content: {
      control: 'text',
      description: 'Tooltip content in the `content` slot',
    },
    position: {
      control: 'select',
      description: 'Popup position relative to trigger button using logical directions',
      options: ['block-start', 'inline-end', 'block-end', 'inline-start'],
    },
  },
  decorators: [
    (Story) =>
      React.createElement(
        'div',
        { style: { display: 'flex', justifyContent: 'center', paddingBlock: '3rem' } },
        React.createElement(Story),
      ),
  ],
  tags: ['autodocs'],
  title: 'clippy/Toggletip',
};

export default meta;
type Story = StoryObj<ToggletipStoryArgs>;

const saveIcon =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2" /><path d="M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M14 4v4h-6v-4" /></svg>';

export const Default: Story = {
  args: {
    content: 'Copy value to clipboard',
    position: 'block-start',
  },
  render: (args: ToggletipStoryArgs) =>
    React.createElement(
      'clippy-toggletip',
      {
        position: args.position,
      },
      React.createElement(
        'clippy-button',
        {
          purpose: 'subtle',
        },
        'Copy value',
      ),
      React.createElement('span', { slot: 'content' }, args.content),
    ),
};

export const KeyboardShortcut: Story = {
  args: {
    position: 'block-start',
  },
  argTypes: {
    content: { control: false },
  },
  parameters: {
    docs: {
      description: {
        story:
          'A keyboard shortcut in the `content` slot. The content becomes the accessible description of the button, so the button is announced as "Save, button, Save: Control + S".',
      },
    },
  },
  render: (args: ToggletipStoryArgs) =>
    React.createElement(
      'clippy-toggletip',
      { position: args.position },
      React.createElement(
        'clippy-button',
        { 'icon-only': true, purpose: 'subtle' },
        'Save',
        React.createElement('clippy-icon', { dangerouslySetInnerHTML: { __html: saveIcon }, slot: 'iconStart' }),
      ),
      React.createElement('span', { slot: 'content' }, 'Save: ', React.createElement('kbd', null, 'Control + S')),
    ),
};
