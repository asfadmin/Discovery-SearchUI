import { Component, computed, inject } from '@angular/core';
import { MatListModule } from '@angular/material/list';

import { HarmonyService } from '@services';
import { HarmonyStore } from '@store';

import { HarmonyJobComponent } from './harmony-job/harmony-job.component';

@Component({
  selector: 'app-harmony-jobs-list',
  imports: [HarmonyJobComponent, MatListModule],
  templateUrl: 'harmony-jobs-list.component.html',
  styleUrl: 'harmony-jobs-list.component.scss',
  host: { style: 'display: block' }, // or :host { display: block } in the styles
})
export class HarmonyJobsListComponent {
  harmony = inject(HarmonyService);
  store = inject(HarmonyStore);

  jobs = computed(() => this.store.jobs());
  loadingJobs = computed(() => this.store.areJobsLoading());
}
