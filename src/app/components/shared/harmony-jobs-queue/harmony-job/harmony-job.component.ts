import { DatePipe } from '@angular/common';
import { Component, input, computed, inject } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { Store } from '@ngrx/store';

import { HarmonyJobsQueueStore } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.store';
import { DatasetChipComponent } from '@components/shared/product-customize-menu/gdal-customize-dialog/gdal-dataset-selector/dataset-info/dataset-chip/dataset-chip.component';
import { HarmonyJob, isHarmonyJobExpired, getDataLinks } from '@models';
import { AppState } from '@store';
import * as queueStore from '@store/queue';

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
  job = input.required<HarmonyJob>();

  harmonyStore = inject(HarmonyJobsQueueStore);
  private store$ = inject<Store<AppState>>(Store);

  private queuedProductIds = this.store$.selectSignal(
    queueStore.getQueuedProductIds,
  );

  public queuedIds = computed(() => {
    return new Set(this.queuedProductIds());
  });

  selectedJobId = computed(() => this.harmonyStore.selectedJobId());
  isExpired = computed(() => isHarmonyJobExpired(this.job()));
  dataLinks = computed(() => getDataLinks(this.job()));

  async toggle() {
    const job = this.job();

    if (isHarmonyJobExpired(job)) {
      return;
    }

    await this.harmonyStore.toggleSelected(job.jobID);
  }
}
