import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { HarmonyLink } from '@models';
import { HarmonyStore } from '@store';

@Component({
  selector: 'app-harmony-jobs-paginator',
  imports: [MatIconButton, MatIcon, MatTooltip],
  templateUrl: 'harmony-jobs-paginator.component.html',
  styleUrl: 'harmony-jobs-paginator.component.scss',
})
export class HarmonyJobsPaginatorComponent {
  store = inject(HarmonyStore);

  loadingJobs = computed(() => this.store.areJobsLoading());
  paginator = computed(() => this.store.paginator());
  title = computed(() => this.paginator()?.self?.title);

  async loadPage(page: HarmonyLink) {
    await this.store.loadPage(page);
  }
}
