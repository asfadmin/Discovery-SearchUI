import {
  HttpClient,
  HttpHeaders,
  HttpParameterCodec,
  HttpParams,
} from '@angular/common/http';
import {
  Injectable,
  computed,
  effect,
  inject,
  linkedSignal,
  resource,
  signal,
  untracked,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom, Observable } from 'rxjs';

import { HarmonyJob, HarmonyJobParameters, HarmonyJobsResp } from '@models';
import { AppState } from '@store';
import * as userStore from '@store/user';

const HARMONY_URL = 'https://harmony.earthdata.nasa.gov';
const HARMONY_JOBS_URL = `${HARMONY_URL}/jobs`;
const HARMONY_SUBMIT_JOB_URL = (collectionId) =>
  `${HARMONY_URL}/${collectionId}/ogc-api-coverages/1.0.0/collections/parameter_vars/coverage/rangeset`;
const HARMONY_JOB_URL = (jobId: string) => `${HARMONY_JOBS_URL}/${jobId}`;

// Angular's default codec leaves characters like , + & = unescaped in values and get jobs escapes commas.
// https://harmony.earthdata.nasa.gov/docs#getting-the-list-of-jobs-for-a-user
const strictCodec: HttpParameterCodec = {
  encodeKey: (k) => encodeURIComponent(k),
  encodeValue: (v) => encodeURIComponent(v),
  decodeKey: (k) => decodeURIComponent(k),
  decodeValue: (v) => decodeURIComponent(v),
};

@Injectable({ providedIn: 'root' })
export class HarmonyService {
  private http = inject(HttpClient);
  private token = inject<Store<AppState>>(Store).selectSignal(
    userStore.getUserEDLToken,
  );

  private page = signal<number>(0);
  label = signal<string | null>(null);

  private pageResource = resource({
    params: () => ({
      page: this.page(),
      label: this.label(),
      token: this.token(),
    }),
    loader: async ({ params }) => {
      const response = this.getJobs(params.page, params.label, params.token);

      return { response: await response, page: params.page };
    },
  });

  private unsortedJobs = linkedSignal<
    { response: HarmonyJobsResp; page: number },
    HarmonyJob[]
  >({
    source: this.pageResource.value,
    computation: (currentPage, previous) => {
      if (!currentPage) {
        return previous?.value ?? [];
      }

      if (currentPage.page === 1) {
        return currentPage.response.jobs;
      }

      return [...(previous?.value ?? []), ...currentPage.response.jobs];
    },
  });

  private sortedJobs = computed(() =>
    [
      ...new Map(this.unsortedJobs().map((job) => [job.jobID, job])).values(),
    ].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    ),
  );

  private harmonyJobParameters = signal<HarmonyJobParameters>(null);

  private jobSubmissionResource = resource({
    params: () => this.harmonyJobParameters(),
    loader: (params) => {
      return this.submitHarmonyJob(params.params);
    },
  });

  private jobIDQueue = signal<string[]>([]);

  private jobIDResource = resource({
    params: () => ({
      id: this.jobIDQueue()[0],
      token: this.token(),
    }),
    loader: ({ params }) => {
      return this.getHarmonyJob(params.id, params.token);
    },
  });

  public hasToken = computed<boolean>(() => (this.token() ? true : false));

  public jobs = computed<HarmonyJob[]>(() => {
    const newJobs = [];

    for (const job of this.sortedJobs()) {
      if (this.jobsByID().has(job.jobID)) {
        newJobs.push(this.jobsByID().get(job.jobID));
        continue;
      }

      newJobs.push(job);
    }

    return newJobs;
  });

  public jobsByID = linkedSignal<HarmonyJob, Map<string, HarmonyJob>>({
    source: this.jobIDResource.value,
    computation: (currentJob, previous) => {
      if (!currentJob) {
        return previous?.value ?? new Map();
      }

      return new Map([
        ...(previous?.value ?? []),
        [currentJob.jobID, currentJob],
      ]);
    },
  });

  public canLoadMore = computed(
    () =>
      !this.pageResource.isLoading() &&
      this.pageResource.value()?.response.jobs.length > 0,
  );

  public submitJob(parameters: HarmonyJobParameters) {
    this.harmonyJobParameters.set(parameters);
  }

  public loadMore(): void {
    if (this.canLoadMore()) {
      this.page.update((page) => page + 1);
    }
  }

  public getJob(id: string): void {
    this.jobIDQueue.update((jobs) => [...jobs, id]);
  }

  public reloadJobs() {
    this.page.set(1);
  }

  public submittedJob = computed(
    () => this.jobSubmissionResource.value()?.jobID,
  );

  constructor() {
    effect(() => {
      const status = this.jobIDResource.status();
      if (
        (status === 'resolved' || status === 'error') &&
        Array.isArray(this.jobIDQueue()) &&
        this.jobIDQueue().length > 0
      ) {
        untracked(() => {
          this.jobsByID(); // Touch the linkedsignal to propagate state from resource to accumulator signal before popping jobs to ensure the value is accumulated.
        });

        this.jobIDQueue.update((jobs) => jobs.slice(1));
      }
    });

    effect(() => {
      const status = this.jobSubmissionResource.status();
      if (
        (status === 'resolved' || status === 'error') &&
        this.jobSubmissionResource.hasValue()
      ) {
        this.getJob(this.jobSubmissionResource.value().jobID);
        this.reloadJobs();
      }
    });

    effect((onCleanup) => {
      const intervalId = setInterval(() => {
        this.updateJobs();
      }, 1000);

      onCleanup(() => {
        clearInterval(intervalId);
      });
    });
  }

  private updateJobs() {
    for (const job of new Set([
      ...this.jobsByID().values(),
      ...this.jobs().values(),
    ])) {
      if (['ready', 'queued', 'running'].includes(job.status)) {
        this.getJob(job.jobID);
      }
    }
  }

  private async submitHarmonyJob(
    parameters: HarmonyJobParameters,
  ): Promise<HarmonyJob> {
    if (!parameters) {
      return undefined;
    }

    let httpParams = new HttpParams({ encoder: strictCodec })
      .set(
        'variable',
        Array.isArray(parameters.variables)
          ? parameters.variables.join(',')
          : parameters.variables,
      )
      .set('granuleName', parameters.granuleName)
      .set('format', parameters.format)
      .set('forceAsync', parameters.forceAsync);

    if (parameters.outputCrs) {
      httpParams = httpParams.set('outputCrs', parameters.outputCrs);
    }

    if (parameters.boundingBox) {
      httpParams = httpParams
        .append(
          'subset',
          `lon(${parameters.boundingBox[0]}:${parameters.boundingBox[2]})`,
        )
        .append(
          'subset',
          `lat(${parameters.boundingBox[1]}:${parameters.boundingBox[3]})`,
        );
    }

    return firstValueFrom(
      this.get<HarmonyJob>(
        HARMONY_SUBMIT_JOB_URL(parameters.collectionID),
        this.token(),
        httpParams,
      ),
    );
  }

  private async getJobs(
    page: number,
    label: string,
    token: string,
  ): Promise<HarmonyJobsResp> {
    if (page === 0) {
      return undefined;
    }

    let httpParams = new HttpParams({ encoder: strictCodec }).set('page', page);
    if (label) {
      httpParams = httpParams.set('label', label);
    }
    return firstValueFrom(
      this.get<HarmonyJobsResp>(HARMONY_JOBS_URL, token, httpParams),
    );
  }

  private async getHarmonyJob(id: string, token: string) {
    if (!id) {
      return undefined;
    }

    return firstValueFrom(this.get<HarmonyJob>(HARMONY_JOB_URL(id), token));
  }

  private get<T>(
    url: string,
    token: string,
    params?: HttpParams,
  ): Observable<T> {
    return this.http.get<T>(url, {
      headers: new HttpHeaders({
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      }),
      params,
      withCredentials: false,
    });
  }
}
