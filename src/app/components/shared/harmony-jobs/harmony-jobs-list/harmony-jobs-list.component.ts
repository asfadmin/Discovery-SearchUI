import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { DatasetChipComponent } from '@components/shared/product-customize-menu/gdal-customize-dialog/gdal-dataset-selector/dataset-info/dataset-chip/dataset-chip.component';
import { HarmonyJob } from '@models';
import { HarmonyService } from '@services';
import { HarmonyStore } from '@store';

import {
  DataLinksPipe,
  IsHarmonyJobExpiredPipe,
  HarmonyJobDetailComponent,
} from './harmony-job-detail/harmony-job-detail.component';
import { HarmonyJobStatusComponent } from './harmony-job-status/harmony-job-status.component';
import { isHarmonyJobExpired } from './is-harmony-job-expired';

@Component({
  selector: 'app-harmony-jobs-list',
  imports: [
    DatePipe,
    MatListModule,
    MatChipsModule,
    HarmonyJobDetailComponent,
    HarmonyJobStatusComponent,
    DataLinksPipe,
    IsHarmonyJobExpiredPipe,
    DatasetChipComponent,
  ],
  templateUrl: 'harmony-jobs-list.component.html',
  styleUrl: 'harmony-jobs-list.component.scss',
})
export class HarmonyJobsListComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());

  selectedJobId = computed(() => this.store.selectedJobId());

  async toggleJob(job: HarmonyJob) {
    if (isHarmonyJobExpired(job)) {
      return;
    }

    await this.store.toggleSelected(job.jobID);
  }
}
