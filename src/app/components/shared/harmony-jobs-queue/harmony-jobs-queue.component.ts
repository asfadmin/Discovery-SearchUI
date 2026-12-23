import {
  CdkVirtualScrollViewport,
  ScrollingModule,
} from '@angular/cdk/scrolling';
import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { TranslateModule } from '@ngx-translate/core';

import { HarmonyJobComponent } from '@components/shared/harmony-jobs-queue/harmony-job/harmony-job.component';
import { HarmonyLabelFilterComponent } from '@components/shared/harmony-jobs-queue/harmony-label-filter/harmony-label-filter.component';
import { HarmonyStore } from '@services/harmony/harmony-store.service';

@Component({
  selector: 'app-harmony-jobs-queue',
  imports: [
    MatListModule,
    HarmonyLabelFilterComponent,
    HarmonyJobComponent,
    TranslateModule,
    MatButtonModule,
    ScrollingModule,
  ],
  providers: [HarmonyStore],
  templateUrl: './harmony-jobs-queue.component.html',
  styleUrl: './harmony-jobs-queue.component.scss',
})
export class HarmonyJobsQueueComponent {
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  harmony = inject(HarmonyStore);

  jobs = computed(() => this.harmony.jobs());
  selectedJobs = signal<string[]>([]);

  loadMoreJobs(): void {
    if (!this.harmony.canLoadMore() || !this.viewport) {
      return;
    }

    const end = this.viewport.getRenderedRange().end;
    const total = this.viewport.getDataLength();

    // Trigger when the rendered range reaches the end (or within a 5-item buffer)
    if (end >= total - 5) {
      this.harmony.loadNextPage();
    }
  }

  constructor() {
    this.harmony.reloadJobs();
  }
}
