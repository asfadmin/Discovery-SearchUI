import { Component, computed, inject } from '@angular/core';
import { MatListModule } from '@angular/material/list';

import { HarmonyJobComponent } from '@components/shared/harmony-jobs-queue/harmony-job/harmony-job.component';
import { HarmonyJobsPaginatorComponent } from '@components/shared/harmony-jobs-queue/harmony-jobs-paginator/harmony-jobs-paginator.component';
import { HarmonyJobsQueueStore } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.store';
import { HarmonyLabelFilterComponent } from '@components/shared/harmony-jobs-queue/harmony-label-filter/harmony-label-filter.component';
import { HarmonyService } from '@services';

@Component({
  selector: 'app-harmony-jobs-queue',
  imports: [
    MatListModule,
    HarmonyJobsPaginatorComponent,
    HarmonyLabelFilterComponent,
    HarmonyJobComponent,
  ],
  providers: [HarmonyJobsQueueStore],
  templateUrl: './harmony-jobs-queue.component.html',
  styleUrl: './harmony-jobs-queue.component.scss',
})
export class HarmonyJobsQueueComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyJobsQueueStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());
}
