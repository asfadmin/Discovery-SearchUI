import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { TokenInputComponent } from 'src/app/token-input.component';

import { HarmonyJob } from './harmony.model';
import { HarmonyService } from './harmony.service';
import { HarmonyStore } from './harmony.store';

@Component({
  selector: 'app-harmony-jobs',
  imports: [TokenInputComponent, DatePipe, MatListModule, MatChipsModule],
  templateUrl: './harmony-jobs.component.html',
  styleUrl: './harmony-jobs.component.scss',
})
export class HarmonyJobsComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => {
    const jobs = this.store.jobs();

    console.log(jobs);
    return jobs;
  });
  loadingJobs = computed(() => this.store.areJobsLoading());

  getJob(job: HarmonyJob) {
    this.store.loadJob(job.jobID);
  }
}
