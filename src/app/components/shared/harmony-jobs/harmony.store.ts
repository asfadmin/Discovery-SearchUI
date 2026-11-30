import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  signalStore,
  withState,
  withMethods,
  patchState,
  withHooks,
  withComputed,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import {
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  filter,
  pipe,
  switchMap,
  tap,
} from 'rxjs';

import { HarmonyJob } from './harmony.model';
import { HarmonyService } from './harmony.service';

interface HarmonyState {
  jobs: HarmonyJob[];
  token: string | null;
  isLoading: boolean;
}

const initialState: HarmonyState = {
  jobs: [],
  token: null,
  isLoading: false,
};

export const HarmonyStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    areJobsLoading: computed(() => store.token() && store.isLoading()),
  })),
  withMethods((store, harmony = inject(HarmonyService)) => ({
    setToken: (token: string | null) =>
      patchState(store, token ? { token } : { token, jobs: [] }),
    loadJobs: rxMethod<string | null>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter((token): token is string => token !== null),
        tap(() => patchState(store, { isLoading: true })),
        switchMap((token) =>
          harmony.getJobs$(token).pipe(
            tapResponse({
              next: (resp) => {
                const jobs = resp.jobs;
                console.log(jobs);
                patchState(store, { jobs, isLoading: false });
              },
              error: (err) => {
                patchState(store, { jobs: [], isLoading: false });
                console.error(err);
              },
            }),
          ),
        ),
      ),
    ),
    loadJob: rxMethod<string>(
      pipe(
        switchMap((jobID) => {
          const token = store.token();
          if (!token) {
            return EMPTY;
          }

          return harmony.getJob$(jobID, token).pipe(
            tapResponse({
              next: (updated) =>
                patchState(store, ({ jobs }) => ({
                  jobs: jobs.map((j) =>
                    j.jobID === updated.jobID ? { ...j, ...updated } : j,
                  ),
                })),
              error: (err) => console.error(err),
            }),
          );
        }),
      ),
    ),
  })),
  withHooks({
    onInit: ({ loadJobs, token }) => loadJobs(token),
  }),
);
