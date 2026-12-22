import {
  computed,
  effect,
  inject,
  Injectable,
  linkedSignal,
  resource,
  signal,
  untracked,
} from '@angular/core';

import { HarmonyJob, HarmonyJobParameters, HarmonyJobsResp } from '@models';

import { HarmonyAPIService } from './harmonyAPI.service';

@Injectable({
  providedIn: 'root',
})
export class HarmonyStore {
  api = inject(HarmonyAPIService);
  private heartbeat = signal<number | null>(null);
  private page = signal<number>(0);
  private label = signal<string | null>(null);
  public filterLabel = this.label.asReadonly();

  private submittedJobId = signal<string | null>(null);

  private pageResource = resource({
    params: () => ({
      page: this.page(),
      label: this.label(),
    }),
    loader: async ({ params }) => {
      if (params.page === 0) {
        return undefined;
      }

      const response = this.api.getJobs(params.page, params.label);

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

  public jobsByID = signal<Map<string, HarmonyJob>>(new Map());

  public canLoadMore = computed(
    () =>
      !this.pageResource.isLoading() &&
      this.pageResource.value()?.response.jobs.length > 0,
  );

  public hasToken = computed(() => this.api.hasToken());

  public async submitJob(parameters: HarmonyJobParameters) {
    const job = await this.api.submitHarmonyJob(parameters);

    this.setJob(job);
    this.submittedJobId.set(job.jobID);
    this.reloadJobs();
  }

  public setLabel(label: string) {
    this.label.set(label);
    this.page.set(1);
  }

  public loadMore(): void {
    if (this.canLoadMore()) {
      this.page.update((page) => page + 1);
    }
  }

  public async getJob(id: string): Promise<void> {
    const job = await this.api.getHarmonyJob(id);

    this.setJob(job);
  }

  public reloadJobs() {
    if (this.page() === 1) {
      this.pageResource.reload();
      return;
    }

    this.page.set(1);
  }

  public submittedJob = computed(() =>
    this.submittedJobId() ? this.jobsByID().get(this.submittedJobId()) : null,
  );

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

  private setJob(job: HarmonyJob) {
    this.jobsByID.update((jobs) => new Map(jobs).set(job.jobID, job));
  }

  constructor() {
    effect((onCleanup) => {
      let heartbeat: number | null = null;
      untracked(() => {
        heartbeat = this.heartbeat();
      });

      if (this.hasToken()) {
        if (heartbeat) {
          window.clearInterval(heartbeat);
        }

        this.heartbeat.set(
          window.setInterval(() => {
            this.updateJobs();
          }, 1000),
        );
      } else {
        window.clearInterval(heartbeat);
        this.heartbeat.set(null);
      }

      onCleanup(() => {
        window.clearInterval(heartbeat);
      });
    });
  }
}
