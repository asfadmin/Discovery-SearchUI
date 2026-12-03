import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  signalStore,
  withState,
  withMethods,
  patchState,
  withHooks,
  withComputed,
  withProps,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Store } from '@ngrx/store';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  firstValueFrom,
  pipe,
  switchMap,
  tap,
} from 'rxjs';

import { AppState } from '@store';
import * as userStore from '@store/user';

import { HarmonyJob, HarmonyLink, HarmonyPagination } from './harmony.model';
import { HarmonyService } from './harmony.service';

interface HarmonyState {
  jobs: HarmonyJob[];
  pageLinks: HarmonyLink[];
  curr: string | null;
  isLoading: boolean;
  loadedJobs: Set<string>;
  labels: string[];
}

const initialState: HarmonyState = {
  jobs: [],
  pageLinks: [],
  curr: null,
  loadedJobs: new Set<string>(),
  isLoading: false,
  labels: [],
};

interface JobsQuery {
  token: string | null;
  labels: string[];
}

const sameQuery = (a: JobsQuery, b: JobsQuery) =>
  a.token === b.token &&
  a.labels.length === b.labels.length &&
  a.labels.every((l, i) => l === b.labels[i]);

export const HarmonyStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    token: inject<Store<AppState>>(Store).selectSignal(
      userStore.getUserEDLToken,
    ),
  })),
  withComputed((store) => ({
    areJobsLoading: computed(() => store.token() && store.isLoading()),
    paginator: computed<HarmonyPagination>(() => {
      const links = store.pageLinks();

      if (links.length === 0) {
        return null;
      }

      const findLinkType = (linkType: string) =>
        store.pageLinks().find((j) => j.rel === linkType);

      return {
        first: findLinkType('first'),
        prev: findLinkType('prev'),
        self: findLinkType('self'),
        next: findLinkType('next'),
        last: findLinkType('last'),
      };
    }),
  })),
  withMethods((store, harmony = inject(HarmonyService)) => ({
    setLabels: (labels: string[]) => patchState(store, { labels }),

    loadJobs: rxMethod<JobsQuery>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(sameQuery),
        filter((q): q is JobsQuery & { token: string } => q.token !== null),
        tap(() => patchState(store, { isLoading: true })),
        switchMap(({ token, labels }) =>
          harmony.getJobs$(token, labels).pipe(
            tapResponse({
              next: ({ jobs, links }) =>
                patchState(store, { jobs, pageLinks: links, isLoading: false }),
              error: (err) => {
                patchState(store, {
                  jobs: [],
                  pageLinks: [],
                  isLoading: false,
                });
                console.error(err);
              },
            }),
          ),
        ),
      ),
    ),
    loadPage: async (pageLink: HarmonyLink) => {
      const token = store.token();
      if (!token) {
        return;
      }

      try {
        patchState(store, { isLoading: true, jobs: [], pageLinks: [] });
        const resp = await firstValueFrom(
          harmony.getPage$(pageLink.href, token),
        );

        const { jobs, links } = resp;
        patchState(store, { jobs, pageLinks: links, isLoading: false });
      } catch (error) {
        console.log(error);
        patchState(store, { isLoading: false });
      }
    },
    getJob: async (jobID: string) => {
      const token = store.token();
      if (!token) {
        return;
      }

      const state = store.jobs().find((j) => j.jobID === jobID)?.state;
      if (state === 'loading' || state === 'loaded') {
        return;
      }

      patchState(store, updateJob(jobID, { state: 'loading' }));
      try {
        const job = await firstValueFrom(harmony.getJob$(jobID, token));
        patchState(store, updateJob(jobID, { ...job, state: 'loaded' }));
      } catch (err) {
        console.error('Error loading job.', err);
        patchState(store, updateJob(jobID, { state: 'error' }));
      }
    },
  })),
  withHooks({
    onInit: ({ loadJobs, token, labels }) =>
      loadJobs(computed(() => ({ token: token(), labels: labels() }))),
  }),
);

function updateJob(jobID: string, changes: Partial<HarmonyJob>) {
  return ({ jobs }: { jobs: HarmonyJob[] }) => ({
    jobs: jobs.map((j) => (j.jobID === jobID ? { ...j, ...changes } : j)),
  });
}
