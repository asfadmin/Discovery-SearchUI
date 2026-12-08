import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { HarmonyJob } from '@models';
import { HarmonyService } from '@services';
import { HarmonyStore } from '@store';

import {
  DataLinksPipe,
  HarmonyJobDetailComponent,
} from './harmony-job-detail/harmony-job-detail.component';

@Component({
  selector: 'app-harmony-jobs-list',
  imports: [
    DatePipe,
    MatListModule,
    MatChipsModule,
    HarmonyJobDetailComponent,
    DataLinksPipe,
  ],
  templateUrl: 'harmony-jobs-list.component.html',
  styleUrl: 'harmony-jobs-list.component.scss',
})
export class HarmonyJobsListComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());

  selectedJobId = signal<string>(null);

  async toggleJob(job: HarmonyJob) {
    const jobId = job.jobID;
    const selected = this.selectedJobId();

    if (selected === jobId) {
      this.selectedJobId.set(null);
    } else {
      this.selectedJobId.set(jobId);
      await this.store.getJob(jobId);
    }
  }
}
