import { computed, effect, inject, Injectable, signal } from '@angular/core';

import { HarmonyJob, HarmonyJobParameters } from '@models';

import { HarmonyAPIService } from './harmony-api.service';

@Injectable({
  providedIn: 'root',
})
export class HarmonyStore {
  api = inject(HarmonyAPIService);
  private pollingInterval = signal<number>(1000);
  private label = signal<string | null>(null);
  public filterLabel = this.label.asReadonly();

  private submittedJobId = signal<string | null>(null);

  private arePagesLoading = signal<boolean>(false);
  private pages = signal<Map<number, string[]>>(new Map());

  private pendingJobs = computed<HarmonyJob[]>(() =>
    [...this.jobsByID().values()].filter((job) =>
      ['ready', 'queued', 'running'].includes(job.status),
    ),
  );

  public jobsByID = signal<Map<string, HarmonyJob>>(new Map());
  public jobs = computed<HarmonyJob[]>(() =>
    [...this.pages().values()]
      .flat()
      .map((jobID) => this.jobsByID().get(jobID)),
  );

  public submittedJob = computed(() =>
    this.submittedJobId() ? this.jobsByID().get(this.submittedJobId()) : null,
  );

  public canLoadMore = computed(() => {
    if (this.arePagesLoading()) {
      return false;
    }

    if (this.pages().size === 0) {
      return true;
    }

    return this.pages().get(Math.max(...this.pages().keys())).length > 0;
  });

  public hasToken = computed(() => this.api.hasToken());

  public async submitJob(parameters: HarmonyJobParameters) {
    const job = await this.api.submitJob(parameters);

    this.setJob(job);
    this.submittedJobId.set(job.jobID);
    await this.reloadJobs();
  }

  public async setLabel(label: string) {
    this.label.set(label);
    await this.reloadJobs();
  }

  public async loadNextPage(): Promise<void> {
    if (!this.canLoadMore()) {
      return;
    }

    const pageCount = this.pages().size;

    this.arePagesLoading.set(true);
    const page = await this.api.getPage(pageCount + 1, this.label());

    this.pages.update((pages) =>
      new Map(pages).set(
        pageCount + 1,
        page.jobs.map((job) => job.jobID),
      ),
    );

    for (const job of page.jobs) {
      this.setJob(job, false);
    }

    this.arePagesLoading.set(false);
  }

  public async getJob(id: string): Promise<void> {
    const job = await this.api.getJob(id);

    this.setJob(job);
  }

  public async reloadJobs() {
    this.pages.set(new Map());
    await this.loadNextPage();
  }

  private async updateJobs() {
    for (const job of this.pendingJobs()) {
      await this.getJob(job.jobID);
    }

    this.pollingInterval.update((interval) => Math.min(interval * 2, 30_000));
  }

  private setJob(job: HarmonyJob, hasDetails = true) {
    const modifiedJob = job;
    modifiedJob.hasDetails = hasDetails && job.status === 'successful';

    this.jobsByID.update((jobs) => new Map(jobs).set(job.jobID, job));
  }

  constructor() {
    effect((onCleanup) => {
      if (!this.hasToken()) {
        return;
      }

      if (!this.pendingJobs() || this.pendingJobs().length === 0) {
        return;
      }

      const heartbeat = window.setInterval(async () => {
        await this.updateJobs();
      }, this.pollingInterval());

      onCleanup(() => {
        window.clearInterval(heartbeat);
      });
    });

    effect(() => {
      if (this.pendingJobs() && this.pendingJobs().length === 0) {
        this.pollingInterval.set(1000);
      }
    });
  }
}
