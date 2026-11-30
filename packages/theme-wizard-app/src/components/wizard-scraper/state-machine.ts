import { resolveUrl, type ScrapedDesignToken } from '@nl-design-system-community/css-scraper';
import { type TemplateResult } from 'lit';
import { assign, fromPromise, raise, setup } from 'xstate';
import { t } from '../../i18n';
import { isFeatureEnabled } from '../../lib/FeatureToggles';
import Scraper from '../../lib/Scraper';

const errorNameToMessageKey: Record<string, string> = {
  ConnectionRefusedError: 'scraper.errors.connectionRefused',
  ForbiddenError: 'scraper.errors.forbidden',
  NotFoundError: 'scraper.errors.notFound',
  TimeoutError: 'scraper.errors.timeOut',
};

export const scraperMachine = setup({
  actions: {
    assignUrl: assign({
      resolvedUrl: ({ event }) => {
        if (event.type === 'SUBMIT') {
          const resolvedUrl = resolveUrl(event.url);
          return resolvedUrl ?? null;
        }
        return null;
      },
      url: ({ event }) => (event.type === 'SUBMIT' ? event.url : null),
    }),
  },
  actors: {
    scrapeTokens: fromPromise<ScrapedDesignToken[], { scraper: Scraper; url: URL }>(({ input }) =>
      input.scraper.getTokens(input.url),
    ),
  },
  delays: {
    // Each loader shows for 3s unless the minimum loading time is toggled off
    loaderStep: () => (isFeatureEnabled('scraper-minimum-loading-time') ? 3000 : 0),
  },
  guards: {
    isValidUrl: ({ event }) => event.type === 'SUBMIT' && Boolean(resolveUrl(event.url)),
  },
  types: {
    context: {} as {
      error: string | TemplateResult;
      result: ScrapedDesignToken[];
      scraper: Scraper;
      url: string | null;
      resolvedUrl: URL | null;
    },
    events: {} as { type: 'SUBMIT'; url: string } | { type: 'TASK_RESOLVED' },
    input: {} as { scraper: Scraper },
  },
}).createMachine({
  id: 'scraper-form',
  context: ({ input }) => ({
    error: '',
    resolvedUrl: null,
    result: [],
    scraper: input.scraper,
    url: null,
  }),
  initial: 'idle',

  states: {
    done: {},

    error: {
      on: {
        SUBMIT: [
          {
            actions: 'assignUrl',
            guard: 'isValidUrl',
            target: 'loading',
          },
          {
            actions: assign({ error: () => t('scraper.invalidUrl') }),
          },
        ],
      },
    },

    idle: {
      on: {
        SUBMIT: [
          {
            actions: 'assignUrl',
            guard: 'isValidUrl',
            target: 'loading',
          },
          {
            actions: assign({ error: () => t('scraper.invalidUrl') }),
            target: 'error',
          },
        ],
      },
    },

    loading: {
      invoke: {
        // url is guaranteed non-null here: SUBMIT always sets it before entering loading.
        input: ({ context }) => ({ scraper: context.scraper, url: context.resolvedUrl as URL }),
        onDone: {
          // No target — stay in the parallel regions; just record the result
          // and raise an internal event so the `task` region can finalize.
          actions: [assign({ result: ({ event }) => event.output }), raise({ type: 'TASK_RESOLVED' })],
        },
        onError: {
          // Exit immediately regardless of where the timer is.
          actions: assign({
            error: ({ event }) => {
              const [firstError] = (event.error as { errors?: { name: string }[] })?.errors ?? [];
              const messageKey = firstError?.name && errorNameToMessageKey[firstError.name];
              return messageKey ? t(messageKey) : t('scraper.errors.error');
            },
          }),
          target: 'error',
        },
        src: 'scrapeTokens',
      },

      // Fires when task.resolved AND timer.timerDone are both reached.
      onDone: 'done',

      // Both regions must finish before `loading.onDone`: the task and the minimum loader time.
      states: {
        // Tracks async task completion.
        task: {
          initial: 'pending',
          states: {
            pending: {
              on: { TASK_RESOLVED: 'resolved' },
            },
            resolved: { type: 'final' },
          },
        },

        // Drives the visual loading steps.
        timer: {
          initial: 'loader1',
          states: {
            loader1: { after: { loaderStep: 'loader2' } },
            loader2: { after: { loaderStep: 'timerDone' } },
            timerDone: { type: 'final' },
          },
        },
      },

      type: 'parallel',
    },
  },
});

export type ScraperMachine = typeof scraperMachine;
