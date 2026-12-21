import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import './index';

const tag = 'clippy-toggletip';

describe(`<${tag}>`, () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <${tag}>
        <clippy-button>Copy</clippy-button>
        <span slot="content">copy value to clipboard</span>
      </${tag}>
    `;
  });

  it('renders tooltip content with role="tooltip"', async () => {
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
    };
    await toggletip.updateComplete;
    const slot = toggletip.shadowRoot.querySelector<HTMLSlotElement>('[role="tooltip"] slot[name="content"]');

    expect(slot?.assignedElements().map((element) => element.textContent)).toEqual(['copy value to clipboard']);
  });

  it('uses default position when no position attribute is set', async () => {
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
    };
    await toggletip.updateComplete;
    const container = toggletip.shadowRoot.querySelector('.clippy-toggletip');

    expect(container?.classList.contains('clippy-toggletip--block-start')).toBe(true);
  });

  it('uses default position when position attribute is null', async () => {
    document.body.innerHTML = `
      <${tag}>
        <clippy-button>Copy</clippy-button>
      </${tag}>
    `;
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
      setAttribute: (name: string, value: string) => void;
      removeAttribute: (name: string) => void;
    };
    // Explicitly set position to null to trigger the null check
    toggletip.setAttribute('position', '');
    toggletip.removeAttribute('position');
    await toggletip.updateComplete;
    const container = toggletip.shadowRoot.querySelector('.clippy-toggletip');

    expect(container?.classList.contains('clippy-toggletip--block-start')).toBe(true);
  });

  it('applies valid position attribute', async () => {
    document.body.innerHTML = `
      <${tag} position="inline-end">
        <clippy-button>Copy</clippy-button>
      </${tag}>
    `;
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
    };
    await toggletip.updateComplete;
    const container = toggletip.shadowRoot.querySelector('.clippy-toggletip');

    expect(container?.classList.contains('clippy-toggletip--inline-end')).toBe(true);
  });

  it('warns and uses default position for invalid position attribute', async () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    document.body.innerHTML = `
      <${tag} position="invalid-position">
        <clippy-button>Copy</clippy-button>
      </${tag}>
    `;
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
    };
    await toggletip.updateComplete;
    const container = toggletip.shadowRoot.querySelector('.clippy-toggletip');

    expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid position "invalid-position". Using default "block-start".');
    expect(container?.classList.contains('clippy-toggletip--block-start')).toBe(true);

    consoleWarnSpy.mockRestore();
  });

  it('renders an empty tooltip without content', async () => {
    document.body.innerHTML = `
      <${tag}>
        <clippy-button>Copy</clippy-button>
      </${tag}>
    `;
    const toggletip = document.querySelector(tag) as unknown as {
      shadowRoot: ShadowRoot;
      updateComplete: Promise<boolean>;
    };
    await toggletip.updateComplete;
    const tooltip = toggletip.shadowRoot.querySelector('[role="tooltip"]');

    expect(tooltip?.textContent?.trim()).toBe('');
  });

  it.each(['block-start', 'inline-end', 'block-end', 'inline-start'])(
    'supports position value "%s"',
    async (position) => {
      document.body.innerHTML = `
        <${tag} position="${position}">
          <clippy-button>Copy</clippy-button>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag) as unknown as {
        shadowRoot: ShadowRoot;
        updateComplete: Promise<boolean>;
      };
      await toggletip.updateComplete;
      const container = toggletip.shadowRoot.querySelector('.clippy-toggletip');

      expect(container?.classList.contains(`clippy-toggletip--${position}`)).toBe(true);
    },
  );

  describe('visibility', () => {
    const getParts = async () => {
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const button = toggletip.querySelector('clippy-button')!;
      await button.updateComplete;
      const popup = toggletip.shadowRoot!.querySelector<HTMLElement>('.clippy-toggletip__popup')!;
      return { button, popup };
    };

    it('shows after a delay on hover', async () => {
      const { button, popup } = await getParts();

      await userEvent.hover(button);
      expect(popup).not.toBeVisible();
      await expect.element(popup).toBeVisible();
    });

    it('shows immediately on focus', async () => {
      const { button, popup } = await getParts();

      button.buttonElement.focus();
      await expect.element(popup, { timeout: 100 }).toBeVisible();
    });

    it('stays open while the popup is hovered', async () => {
      const { button, popup } = await getParts();

      await userEvent.hover(button);
      await expect.element(popup).toBeVisible();
      await userEvent.hover(popup);
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(popup).toBeVisible();
    });

    it('hides on Escape while hovered and shows again when the pointer comes back', async () => {
      const { button, popup } = await getParts();

      await userEvent.hover(button);
      await expect.element(popup).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(popup).not.toBeVisible();

      await userEvent.unhover(button);
      await userEvent.hover(button);
      await expect.element(popup).toBeVisible();
    });

    it('lets Escape propagate to other listeners', async () => {
      const { button, popup } = await getParts();
      const keydown = vi.fn();
      globalThis.addEventListener('keydown', keydown);

      try {
        await userEvent.hover(button);
        await expect.element(popup).toBeVisible();
        await userEvent.keyboard('{Escape}');

        expect(keydown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));
      } finally {
        globalThis.removeEventListener('keydown', keydown);
      }
    });

    it('hides on Escape while focused and shows again when focus comes back', async () => {
      const { button, popup } = await getParts();

      button.buttonElement.focus();
      await expect.element(popup).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(popup).not.toBeVisible();
      expect(button.matches(':focus-within')).toBe(true);

      button.buttonElement.blur();
      button.buttonElement.focus();
      await expect.element(popup).toBeVisible();
    });
  });

  describe('content slot', () => {
    it('renders slotted content', async () => {
      document.body.innerHTML = `
        <${tag}>
          <clippy-button icon-only>Save</clippy-button>
          <span slot="content">Save the <em>draft</em></span>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const slot = toggletip.shadowRoot!.querySelector<HTMLSlotElement>('[role="tooltip"] slot[name="content"]')!;

      expect(slot.assignedElements()).toEqual([toggletip.querySelector('[slot="content"]')]);
    });

    it('sets describedBy on a slotted clippy-button to the content', async () => {
      document.body.innerHTML = `
        <${tag}>
          <clippy-button icon-only>Save</clippy-button>
          <span slot="content">Save: <kbd>Control + S</kbd></span>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const button = toggletip.querySelector('clippy-button')!;
      await button.updateComplete;
      const content = toggletip.querySelector('[slot="content"]');

      expect(button.describedBy).toEqual([content]);
      expect(button.buttonElement.ariaDescribedByElements).toEqual([content]);
    });

    it('sets describedBy to every slotted content element', async () => {
      document.body.innerHTML = `
        <${tag}>
          <clippy-button icon-only>Save</clippy-button>
          <span slot="content">Saves the <strong>draft</strong></span>
          <p slot="content">Control + S</p>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const button = toggletip.querySelector('clippy-button')!;
      await button.updateComplete;
      const content = [...toggletip.querySelectorAll('[slot="content"]')];

      expect(button.describedBy).toEqual(content);
      expect(button.buttonElement.ariaDescribedByElements).toEqual(content);
    });

    it('clears describedBy when the content is removed', async () => {
      document.body.innerHTML = `
        <${tag}>
          <clippy-button icon-only>Save</clippy-button>
          <span slot="content">Save: <kbd>Control + S</kbd></span>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const button = toggletip.querySelector('clippy-button')!;
      await expect.poll(() => button.describedBy).toHaveLength(1);

      toggletip.querySelector('[slot="content"]')!.remove();
      await expect.poll(() => button.describedBy).toBeUndefined();
    });

    it('renders the deprecated text when the content slot is empty', async () => {
      document.body.innerHTML = `
        <${tag} text="Copy">
          <clippy-button>Copy</clippy-button>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const tooltip = toggletip.shadowRoot!.querySelector('[role="tooltip"]')!;

      expect(tooltip.textContent?.trim()).toBe('Copy');
      expect(toggletip.querySelector('clippy-button')!.describedBy).toBeUndefined();
    });

    it('renders slotted content instead of the deprecated text', async () => {
      document.body.innerHTML = `
        <${tag} text="fallback">
          <clippy-button>Copy</clippy-button>
          <span slot="content">Copy the value</span>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;
      const slot = toggletip.shadowRoot!.querySelector<HTMLSlotElement>('[role="tooltip"] slot[name="content"]')!;

      expect(slot.assignedElements()).toEqual([toggletip.querySelector('[slot="content"]')]);
    });

    it('does not set describedBy without content', async () => {
      document.body.innerHTML = `
        <${tag}>
          <clippy-button icon-only>Copy</clippy-button>
        </${tag}>
      `;
      const toggletip = document.querySelector(tag)!;
      await toggletip.updateComplete;

      expect(toggletip.querySelector('clippy-button')!.describedBy).toBeUndefined();
    });
  });

  describe('positioning', () => {
    // WCAG 1.4.10 Reflow: content must fit a 320 CSS px wide viewport
    const reflowViewport = { height: 640, width: 320 };
    // Vitest browser mode's default viewport
    const defaultViewport = { height: 896, width: 414 };

    it.each(['block-start', 'block-end'])('keeps the %s popup within a 320px wide viewport', async (position) => {
      await page.viewport(reflowViewport.width, reflowViewport.height);
      try {
        document.body.innerHTML = `
          <div style="display: flex; justify-content: space-between">
            <${tag} position="${position}">
              <clippy-button>Start</clippy-button>
              <span slot="content">A long tooltip text near the start of the viewport</span>
            </${tag}>
            <${tag} position="${position}">
              <clippy-button>End</clippy-button>
              <span slot="content">A long tooltip text near the end of the viewport</span>
            </${tag}>
          </div>
        `;
        for (const toggletip of document.querySelectorAll(tag)) {
          await toggletip.updateComplete;
          const button = toggletip.querySelector('clippy-button')!;
          await button.updateComplete;
          await userEvent.hover(button);
          const popup = toggletip.shadowRoot!.querySelector<HTMLElement>('.clippy-toggletip__popup')!;
          await expect.element(popup).toBeVisible();

          const { left, right } = popup.getBoundingClientRect();
          expect(left).toBeGreaterThanOrEqual(0);
          expect(right).toBeLessThanOrEqual(globalThis.innerWidth);
        }
      } finally {
        await page.viewport(defaultViewport.width, defaultViewport.height);
      }
    });

    const showPopup = async (toggletip: HTMLElementTagNameMap[typeof tag]) => {
      await toggletip.updateComplete;
      const button = toggletip.querySelector('clippy-button')!;
      await button.updateComplete;
      await userEvent.hover(button);
      const popup = toggletip.shadowRoot!.querySelector<HTMLElement>('.clippy-toggletip__popup')!;
      await expect.element(popup).toBeVisible();
      return { button: button.getBoundingClientRect(), popup: popup.getBoundingClientRect() };
    };

    it('places the popup next to the trigger', async () => {
      document.body.innerHTML = `
        <div style="padding: 10rem">
          <${tag}><clippy-button>Save</clippy-button><span slot="content">Save</span></${tag}>
        </div>
      `;
      const { button, popup } = await showPopup(document.querySelector(tag)!);

      expect(popup.bottom).toBeLessThanOrEqual(button.top);
    });

    it('flips a block-start popup below the trigger at the top of the viewport', async () => {
      document.body.innerHTML = `
        <${tag} position="block-start"><clippy-button>Save</clippy-button><span slot="content">Save</span></${tag}>
      `;
      const { button, popup } = await showPopup(document.querySelector(tag)!);

      expect(popup.top).toBeGreaterThanOrEqual(button.bottom);
    });

    it('flips an inline-start popup after the trigger at the start of the viewport', async () => {
      document.body.innerHTML = `
        <div style="padding-block: 10rem">
          <${tag} position="inline-start"><clippy-button>Save</clippy-button><span slot="content">Save</span></${tag}>
        </div>
      `;
      const { button, popup } = await showPopup(document.querySelector(tag)!);

      expect(popup.left).toBeGreaterThanOrEqual(button.right);
    });
  });
});
