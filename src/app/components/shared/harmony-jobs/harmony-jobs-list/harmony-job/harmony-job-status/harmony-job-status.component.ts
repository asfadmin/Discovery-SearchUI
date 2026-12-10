import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

import { DatasetChipComponent } from '@components/shared/product-customize-menu/gdal-customize-dialog/gdal-dataset-selector/dataset-info/dataset-chip/dataset-chip.component';
import { HarmonyJob, HarmonyJobStatus } from '@models';

import { isHarmonyJobExpired } from '../../is-harmony-job-expired';

@Component({
  selector: 'app-harmony-job-status',
  imports: [MatIcon, DatasetChipComponent],
  templateUrl: './harmony-job-status.component.html',
  styleUrl: './harmony-job-status.component.scss',
})
export class HarmonyJobStatusComponent {
  job = input.required<HarmonyJob>();

  status = computed(() => this.job().status);
  statusClass = computed(() => {
    if (this.isExpired()) {
      return '';
    } else {
      return `status-${this.status()}`;
    }
  });
  isLoading = computed(() => this.job().state === 'loading');
  isExpired = computed(() => isHarmonyJobExpired(this.job()));

  status_icon: Record<HarmonyJobStatus, string> = {
    ready: 'input',
    queued: 'schedule',
    running: 'sync',
    successful: 'check_circle',
    failed: 'error',
    canceled: 'block',
    warning: 'warning',
  };
}
