import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

import { TokenInputComponent } from 'src/app/token-input.component';

import { HarmonyJob, HarmonyLink } from './harmony.model';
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

    return jobs;
  });
  paginator = computed(() => {
    const links = this.store.paginator();
    console.log(links);
    return links;
  });
  loadingJobs = computed(() => this.store.areJobsLoading());

  async getJob(job: HarmonyJob) {
    await this.store.getJob(job.jobID);
  }

  async loadPage(page: HarmonyLink) {
    await this.store.loadPage(page);
  }
}
