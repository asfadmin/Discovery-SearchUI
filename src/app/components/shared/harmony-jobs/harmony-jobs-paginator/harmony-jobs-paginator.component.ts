import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { HarmonyLink } from '../harmony.model';
import { HarmonyStore } from '../harmony.store';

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
  title = computed(() => {
    const title = this.paginator().self.title;

    const parts = title.split('(');
    if (parts) {
      console.log(parts);
      return `(${parts.at(-1)}`;
    } else {
      return title;
    }
  });

  async loadPage(page: HarmonyLink) {
    await this.store.loadPage(page);
  }
}
