import './index';
import { describe, expect, it, afterEach, beforeEach, vi } from 'vitest';
import { ClippyButton } from './index';

const tag = 'clippy-button';

describe(`<${tag}>`, () => {
  let component: ClippyButton;

  const render = (html: string) => {
    document.body.innerHTML = html;
    component = document.querySelector(tag) as ClippyButton;
  };

  beforeEach(() => {
    render(`<${tag}>Label</${tag}>`);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('Basic rendering', () => {
    it('renders', async () => {
      await component.updateComplete;
      await expect.element(component).toBeInTheDocument();
    });

    it('renders a button with default type "button" and the slotted label', async () => {
      await component.updateComplete;

      expect(component.buttonElement).toBeTruthy();
      expect(component.buttonElement.getAttribute('type')).toBe('button');
      expect(component.textContent).toContain('Label');
      expect(component.buttonElement.querySelector('slot:not([name])')).toBeTruthy();
    });
  });

  describe('aria-expanded', () => {
    it('is not rendered when expanded is not set', async () => {
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-expanded')).toBeNull();
    });

    it('renders "true" when the expanded attribute is set', async () => {
      render(`<${tag} expanded>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-expanded')).toBe('true');
    });

    it('renders "false" when expanded is explicitly set to false', async () => {
      component.expanded = false;
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-expanded')).toBe('false');
    });

    it('renders "false" when the expanded attribute is removed after being set', async () => {
      render(`<${tag} expanded>Label</${tag}>`);
      await component.updateComplete;

      component.removeAttribute('expanded');
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('type', () => {
    it.each(['button', 'submit', 'reset'] as const)('renders type "%s"', async (type) => {
      render(`<${tag} type="${type}">Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('type')).toBe(type);
    });

    it('warns and falls back to "button" for an invalid type', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(`<${tag} type="invalid">Label</${tag}>`);
      await component.updateComplete;

      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid button type "invalid". Using default "button".');
      expect(component.buttonElement.getAttribute('type')).toBe('button');

      consoleWarnSpy.mockRestore();
    });
  });

  describe('aria-pressed', () => {
    it('is not rendered when toggle is not set, even if pressed is set', async () => {
      render(`<${tag} pressed>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-pressed')).toBeNull();
      expect(component.buttonElement.classList.contains('nl-button--pressed')).toBe(false);
    });

    it('reflects pressed when toggle is set', async () => {
      render(`<${tag} toggle pressed>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-pressed')).toBe('true');
      expect(component.buttonElement.classList.contains('nl-button--pressed')).toBe(true);
    });

    it('renders "false" when toggle is set but pressed is not', async () => {
      render(`<${tag} toggle>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-pressed')).toBe('false');
      expect(component.buttonElement.classList.contains('nl-button--pressed')).toBe(false);
    });
  });

  describe('disabled', () => {
    it('is not rendered by default', async () => {
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-disabled')).toBeNull();
      expect(component.buttonElement.classList.contains('nl-button--disabled')).toBe(false);
    });

    it('renders aria-disabled="true" and the disabled class when disabled', async () => {
      render(`<${tag} disabled>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-disabled')).toBe('true');
      expect(component.buttonElement.classList.contains('nl-button--disabled')).toBe(true);
    });
  });

  describe('aria-controls and aria-haspopup', () => {
    it('are not rendered by default', async () => {
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-controls')).toBeNull();
      expect(component.buttonElement.getAttribute('aria-haspopup')).toBeNull();
    });

    it('render when controls and has-popup are set', async () => {
      render(`<${tag} controls="menu-id" has-popup="menu">Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.getAttribute('aria-controls')).toBe('menu-id');
      expect(component.buttonElement.getAttribute('aria-haspopup')).toBe('menu');
    });
  });

  describe('describedBy', () => {
    it('does not set ariaDescribedByElements by default', async () => {
      await component.updateComplete;

      expect(component.buttonElement.ariaDescribedByElements).toBeNull();
    });

    it('passes the elements to ariaDescribedByElements of the inner button', async () => {
      const description = document.createElement('p');
      document.body.append(description);

      component.describedBy = [description];
      await component.updateComplete;

      expect(component.buttonElement.ariaDescribedByElements).toEqual([description]);
    });

    it('resets ariaDescribedByElements to null when describedBy is cleared', async () => {
      const description = document.createElement('p');
      document.body.append(description);

      component.describedBy = [description];
      await component.updateComplete;
      component.describedBy = undefined;
      await component.updateComplete;

      expect(component.buttonElement.ariaDescribedByElements).toBeNull();
    });
  });

  describe('state classes', () => {
    it('applies the busy class when busy', async () => {
      render(`<${tag} busy>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.classList.contains('nl-button--busy')).toBe(true);
    });

    it('applies the icon-only class when icon-only is set', async () => {
      render(`<${tag} icon-only>Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.classList.contains('nl-button--icon-only')).toBe(true);
    });
  });

  describe('size', () => {
    it('does not apply a size class for the default "medium" size', async () => {
      await component.updateComplete;

      expect(component.buttonElement.classList.contains('clippy-button--small')).toBe(false);
    });

    it('applies the small size class when size="small"', async () => {
      render(`<${tag} size="small">Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.classList.contains('clippy-button--small')).toBe(true);
    });

    it('warns and uses the default size for an invalid size', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(`<${tag} size="huge">Label</${tag}>`);
      await component.updateComplete;

      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid size "huge". Using default "medium".');
      expect(component.buttonElement.classList.contains('clippy-button--small')).toBe(false);

      consoleWarnSpy.mockRestore();
    });
  });

  describe('purpose', () => {
    it.each(['primary', 'secondary', 'subtle'] as const)(
      'applies the "%s" purpose class and reflects the attribute',
      async (purpose) => {
        render(`<${tag} purpose="${purpose}">Label</${tag}>`);
        await component.updateComplete;

        expect(component.buttonElement.classList.contains(`nl-button--${purpose}`)).toBe(true);
        expect(component.getAttribute('purpose')).toBe(purpose);
      },
    );

    it('applies both subtle and subtle-inverse classes for purpose="subtle-inverse"', async () => {
      render(`<${tag} purpose="subtle-inverse">Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.classList.contains('nl-button--subtle')).toBe(true);
      expect(component.buttonElement.classList.contains('nl-button--subtle-inverse')).toBe(true);
    });

    it('warns and applies no purpose class for an invalid purpose', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(`<${tag} purpose="invalid">Label</${tag}>`);
      await component.updateComplete;

      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid purpose "invalid".');
      expect(component.buttonElement.className).not.toContain('nl-button--invalid');

      consoleWarnSpy.mockRestore();
    });
  });

  describe('hint', () => {
    it.each(['positive', 'negative'] as const)('applies the "%s" hint class', async (hint) => {
      render(`<${tag} hint="${hint}">Label</${tag}>`);
      await component.updateComplete;

      expect(component.buttonElement.classList.contains(`nl-button--${hint}`)).toBe(true);
    });

    it('warns and applies no hint class for an invalid hint', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(`<${tag} hint="invalid">Label</${tag}>`);
      await component.updateComplete;

      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid hint "invalid".');
      expect(component.buttonElement.className).not.toContain('nl-button--invalid');

      consoleWarnSpy.mockRestore();
    });
  });
});
