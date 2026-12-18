import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { HarmonyJobsQueueStore } from '@components/shared/harmony-jobs-queue/harmony-jobs-queue.store';
import { HarmonyLink } from '@models';

@Component({
  selector: 'app-harmony-jobs-paginator',
  imports: [MatIconButton, MatIcon, MatTooltip],
  templateUrl: 'harmony-jobs-paginator.component.html',
  styleUrl: 'harmony-jobs-paginator.component.scss',
})
export class HarmonyJobsPaginatorComponent {
  store = inject(HarmonyJobsQueueStore);

  loadingJobs = computed(() => this.store.areJobsLoading());
  paginator = computed(() => this.store.paginator());
  title = computed(() => this.paginator()?.self?.title);

  async loadPage(page: HarmonyLink) {
    await this.store.loadPage(page);
  }
}
