import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { HarmonyJob } from '../harmony.model';
import { HarmonyService } from '../harmony.service';
import { HarmonyStore } from '../harmony.store';

@Component({
  selector: 'app-harmony-jobs-list',
  imports: [DatePipe, MatListModule, MatChipsModule],
  templateUrl: 'harmony-jobs-list.component.html',
  styleUrl: 'harmony-jobs-list.component.scss',
})
export class HarmonyJobsListComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());

  async getJob(job: HarmonyJob) {
    await this.store.getJob(job.jobID);
  }
}
