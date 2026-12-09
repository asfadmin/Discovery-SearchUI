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
} from 'rxjs';

import {
  HarmonyJob,
  HarmonyJobParameters,
  HarmonyLink,
  HarmonyPagination,
} from '@models';
import { HarmonyService } from '@services';
import { AppState } from '@store';
import * as userStore from '@store/user';

interface HarmonyState {
  jobs: HarmonyJob[];
  pageLinks: HarmonyLink[];
  selectedJobId: string | null;
  isLoading: boolean;
  label: string | null;
}

const initialState: HarmonyState = {
  jobs: [],
  pageLinks: [],
  selectedJobId: null,
  isLoading: false,
  label: null,
};

interface JobsQuery {
  token: string | null;
  label: string | null;
}

const sameQuery = (a: JobsQuery, b: JobsQuery) =>
  a.token === b.token && a.label === b.label;

export const HarmonyStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    token: inject<Store<AppState>>(Store).selectSignal(
      userStore.getUserEDLToken,
    ),
  })),
  withComputed((store) => {
    const areJobsLoading = computed(() => store.token() && store.isLoading());
    const paginator = computed<HarmonyPagination>(() => {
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
    });

    const showPaginator = computed(() => {
      const pages = paginator();
      if (!pages) {
        return;
      }

      const arePages = [pages.next, pages.first, pages.prev, pages.last].some(
        Boolean,
      );

      return !areJobsLoading() && arePages;
    });

    return {
      paginator,
      showPaginator,
      areJobsLoading,
      areNoResults: computed(
        () => !areJobsLoading() && store.jobs().length === 0,
      ),
    };
  }),
  withMethods((store, harmony = inject(HarmonyService)) => {
    const getJob = async (jobID: string) => {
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
    };

    return {
      getJob,
      setLabel: (label: string) => patchState(store, { label }),

      loadJobs: rxMethod<JobsQuery>(
        pipe(
          debounceTime(500),
          distinctUntilChanged(sameQuery),
          filter((q): q is JobsQuery & { token: string } => q.token !== null),
          switchMap((jobsQuery) => {
            patchState(store, { isLoading: true });

            const { token, label } = jobsQuery;
            const jobsRequest$ = harmony.getJobs$(token, label);

            const onSuccess = ({ jobs, links }) =>
              patchState(store, {
                jobs,
                pageLinks: links,
                isLoading: false,
                selectedJobId: null,
              });

            const onError = (err: unknown) => {
              patchState(store, {
                jobs: [],
                pageLinks: [],
                isLoading: false,
                selectedJobId: null,
              });
              console.error(err);
            };

            return jobsRequest$.pipe(
              tapResponse({
                next: onSuccess,
                error: onError,
              }),
            );
          }),
        ),
      ),

      loadPage: async (pageLink: HarmonyLink) => {
        const token = store.token();
        if (!token) {
          return;
        }

        try {
          patchState(store, {
            isLoading: true,
            jobs: [],
            pageLinks: [],
            selectedJobId: null,
          });
          const resp = await firstValueFrom(
            harmony.getPage$(pageLink.href, token),
          );

          const { jobs, links } = resp;
          patchState(store, {
            jobs,
            pageLinks: links,
            isLoading: false,
            selectedJobId: null,
          });
        } catch (error) {
          console.log(error);
          patchState(store, { isLoading: false });
        }
      },

      toggleSelected: async (jobId: string) => {
        const selected = store.selectedJobId();

        if (selected === jobId) {
          patchState(store, { selectedJobId: null });
        } else {
          patchState(store, { selectedJobId: jobId });
          await getJob(jobId);
        }
      },

      submitJob: async (params: HarmonyJobParameters): Promise<HarmonyJob> => {
        const token = store.token();

        return firstValueFrom(harmony.submitJob$(params, token));
      },
    };
  }),
  withHooks({
    onInit: ({ loadJobs, token, label }) =>
      loadJobs(computed(() => ({ token: token(), label: label() }))),
  }),
);

function updateJob(jobID: string, changes: Partial<HarmonyJob>) {
  return ({ jobs }: { jobs: HarmonyJob[] }) => ({
    jobs: jobs.map((j) => (j.jobID === jobID ? { ...j, ...changes } : j)),
  });
}
