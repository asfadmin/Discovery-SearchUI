import { DatePipe } from '@angular/common';
import {
  Component,
  input,
  computed,
  inject,
  DestroyRef,
  linkedSignal,
  effect,
  resource,
  ResourceLoaderParams,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatListModule } from '@angular/material/list';
import { interval } from 'rxjs';

import { HarmonyJobsQueueStore } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.store';
import { DatasetChipComponent } from '@components/shared/product-customize-menu/gdal-customize-dialog/gdal-dataset-selector/dataset-info/dataset-chip/dataset-chip.component';
import { HarmonyJob, isHarmonyJobExpired, getDataLinks } from '@models';
import { HarmonyService } from '@services';

import { HarmonyJobDetailComponent } from './harmony-job-detail/harmony-job-detail.component';
import { HarmonyJobStatusComponent } from './harmony-job-status/harmony-job-status.component';

@Component({
  selector: 'app-harmony-job',
  imports: [
    DatePipe,
    MatListModule,
    HarmonyJobDetailComponent,
    HarmonyJobStatusComponent,
    DatasetChipComponent,
  ],
  templateUrl: './harmony-job.component.html',
  styleUrl: './harmony-job.component.scss',
})
export class HarmonyJobComponent {
  private destroyRef = inject(DestroyRef);
  private tick = toSignal(interval(1000), { initialValue: 0 });
  private gatedTick = computed(() =>
    ['ready', 'queued', 'running'].includes(this.currentJob().status)
      ? this.tick()
      : 0,
  );
  job = input.required<HarmonyJob>();
  jobResource = resource({
    params: () => ({ id: this.job().jobID, tick: this.gatedTick() }),
    loader: ({
      params,
    }: ResourceLoaderParams<{ id: string; tick: number }>) => {
      if (params.tick === 0) {
        return undefined;
      }
      return this.service.getJob(params.id);
    },
  });
  currentJob = linkedSignal<HarmonyJob>(() => this.job());

  service = inject(HarmonyService);
  store = inject(HarmonyJobsQueueStore);

  selectedJobId = computed(() => this.store.selectedJobId());
  isExpired = computed(() => isHarmonyJobExpired(this.job()));
  dataLinks = computed(() => getDataLinks(this.job()));

  async toggle() {
    const job = this.job();

    if (isHarmonyJobExpired(job)) {
      return;
    }

    await this.store.toggleSelected(job.jobID);
  }

  constructor() {
    effect(() => {
      console.log(this.gatedTick());
    });

    effect(() => {
      if (this.jobResource.hasValue()) {
        this.currentJob.set(this.jobResource.value());
      }
    });
  }
}
